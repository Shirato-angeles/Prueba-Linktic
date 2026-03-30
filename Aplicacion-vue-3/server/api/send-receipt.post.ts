import { Resend } from 'resend'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { buyerName, buyerEmail, orderId, items, total, paymentMethod } = body

  // Validación básica
  if (!buyerEmail || !orderId || !items) {
    throw createError({ statusCode: 400, message: 'Datos incompletos' })
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw createError({ statusCode: 500, message: 'RESEND_API_KEY no configurada en .env' })
  }

  const resend = new Resend(apiKey)

  const fmt = (price: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price)

  const methodLabel: Record<string, string> = {
    card: '💳 Tarjeta de crédito/débito',
    pse:  '🏦 PSE — Débito bancario',
    link: '🔗 Link de pago',
  }

  const itemsHtml = (items as any[]).map((item) => `
    <tr>
      <td style="padding:12px 16px;border-bottom:1px solid #1a2540;color:#c8d6f0;font-size:14px">
        ${item.name}
        <div style="font-size:11px;color:#4a6080;margin-top:2px">Cantidad: ${item.quantity}</div>
      </td>
      <td style="padding:12px 16px;border-bottom:1px solid #1a2540;text-align:right;color:#00C9FF;font-weight:700;font-size:14px;white-space:nowrap">
        ${fmt(item.price * item.quantity)}
      </td>
    </tr>
  `).join('')

  try {
    const { data, error } = await resend.emails.send({
      // ⚠️ SIN dominio propio verificado → usa EXACTAMENTE este remitente
      from: 'TechStore <onboarding@resend.dev>',
      // ⚠️ SIN dominio propio → el TO debe ser TU propio email (limitación del plan gratis)
      // Una vez verifiques tu dominio puedes enviar a cualquier destinatario
      to: buyerEmail,
      reply_to: 'noreply@techstore.co',
      subject: `✅ Orden ${orderId} confirmada · TechStore`,
      html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#080D1A;font-family:Arial,sans-serif;-webkit-font-smoothing:antialiased">
<div style="max-width:580px;margin:0 auto;padding:32px 16px">

  <!-- LOGO -->
  <div style="text-align:center;margin-bottom:28px">
    <div style="display:inline-block;background:#0C1223;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px 28px">
      <span style="font-size:22px;font-weight:900;color:#ffffff;letter-spacing:-0.03em">
        Tech<span style="color:#00C9FF">Store</span>
        <span style="margin-left:6px;font-size:18px">⚡</span>
      </span>
    </div>
  </div>

  <!-- SUCCESS HERO -->
  <div style="background:linear-gradient(145deg,#0f1e38,#0C1223);border:1px solid rgba(52,211,153,0.2);border-radius:20px;padding:36px 32px;text-align:center;margin-bottom:20px">
    <div style="width:70px;height:70px;border-radius:50%;background:rgba(52,211,153,0.1);border:2px solid rgba(52,211,153,0.25);margin:0 auto 20px;display:flex;align-items:center;justify-content:center;font-size:32px;line-height:70px">
      ✅
    </div>
    <h1 style="color:#ffffff;font-size:26px;font-weight:900;letter-spacing:-0.03em;margin:0 0 10px">¡Compra confirmada!</h1>
    <p style="color:rgba(200,214,240,0.6);font-size:15px;margin:0 0 24px;line-height:1.5">
      Hola <strong style="color:#E8EDF8">${buyerName}</strong>,<br>tu pedido fue procesado exitosamente.
    </p>
    <div style="display:inline-block;background:rgba(0,201,255,0.08);border:1px solid rgba(0,201,255,0.2);border-radius:12px;padding:12px 24px">
      <div style="font-size:10px;color:rgba(0,201,255,0.55);letter-spacing:0.12em;text-transform:uppercase;margin-bottom:5px">Número de orden</div>
      <div style="font-family:Courier New,monospace;font-size:20px;font-weight:700;color:#00C9FF;letter-spacing:0.08em">${orderId}</div>
    </div>
  </div>

  <!-- ORDER ITEMS -->
  <div style="background:#0C1223;border:1px solid rgba(255,255,255,0.07);border-radius:16px;overflow:hidden;margin-bottom:16px">
    <div style="padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.06);background:rgba(0,201,255,0.04)">
      <span style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:rgba(0,201,255,0.7)">
        🛍️ Detalle del pedido
      </span>
    </div>
    <table style="width:100%;border-collapse:collapse">
      ${itemsHtml}
      <tr>
        <td style="padding:16px 20px;background:rgba(255,255,255,0.02)">
          <span style="color:rgba(200,214,240,0.5);font-size:14px;font-weight:500">Total pagado</span>
        </td>
        <td style="padding:16px 20px;background:rgba(255,255,255,0.02);text-align:right">
          <span style="font-size:22px;font-weight:900;color:#ffffff;letter-spacing:-0.03em">
            <span style="color:#00C9FF">$</span>${fmt(total).replace(/[$COP\s]/g, '').trim()}
          </span>
        </td>
      </tr>
    </table>
  </div>

  <!-- INFO GRID -->
  <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
    <tr>
      <td style="width:50%;padding-right:8px;vertical-align:top">
        <div style="background:#0C1223;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:16px">
          <div style="font-size:10px;color:rgba(200,214,240,0.3);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px">Método de pago</div>
          <div style="font-size:13px;font-weight:600;color:#E8EDF8">${methodLabel[paymentMethod] || '💳 Tarjeta'}</div>
        </div>
      </td>
      <td style="width:50%;padding-left:8px;vertical-align:top">
        <div style="background:#0C1223;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:16px">
          <div style="font-size:10px;color:rgba(200,214,240,0.3);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:8px">Envío estimado</div>
          <div style="font-size:13px;font-weight:600;color:#34D399">🚚 Gratis · 3–5 días</div>
        </div>
      </td>
    </tr>
  </table>

  <!-- SECURITY BADGE -->
  <div style="text-align:center;padding:14px;background:#0C1223;border:1px solid rgba(255,255,255,0.05);border-radius:12px;margin-bottom:24px">
    <span style="font-size:11px;color:rgba(200,214,240,0.25)">🔒 Transacción cifrada con SSL 256-bit · PCI DSS Compliant</span>
  </div>

  <!-- FOOTER -->
  <div style="text-align:center;padding-top:20px;border-top:1px solid rgba(255,255,255,0.06)">
    <p style="font-size:11px;color:rgba(200,214,240,0.2);margin:0 0 6px">
      © 2026 TechStore · Todos los derechos reservados a Miguel Angel Hurtado
    </p>
    <p style="font-size:10px;color:rgba(200,214,240,0.12);margin:0">
      Recibiste este correo porque realizaste una compra en TechStore · ${buyerEmail}
    </p>
  </div>

</div>
</body>
</html>
      `,
    })

    if (error) {
      console.error('[send-receipt] Resend error:', error)
      throw createError({
        statusCode: 500,
        message: `Error de Resend: ${error.message}`,
      })
    }

    return { success: true, emailId: data?.id }

  } catch (err: any) {
    console.error('[send-receipt] Caught error:', err)
    throw createError({
      statusCode: 500,
      message: err.message || 'Error al enviar el email',
    })
  }
})