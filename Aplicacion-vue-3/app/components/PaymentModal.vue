<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { useProductsStore } from '~/stores/products'

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ success: [orderId: string] }>()

const cartStore = useCartStore()
const productStore = useProductsStore()
const toast = useToast()

type Step = 1 | 2 | 3
type PaymentMethod = 'card' | 'pse' | 'link'

const currentStep = ref<Step>(1)
const isProcessing = ref(false)
const activePayMethod = ref<PaymentMethod>('card')
const generatedOrderId = ref('')

// Buyer form
const buyer = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  document: '',
})

// Card form
const card = reactive({
  number: '',
  name: '',
  expiry: '',
  cvv: '',
})

const isFlipped = ref(false)

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(price)

const isEmailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyer.email))

const isStep1Valid = computed(() =>
  buyer.firstName.trim() &&
  buyer.lastName.trim() &&
  isEmailValid.value &&
  buyer.city.trim() &&
  buyer.document.trim()
)

const onCardInput = (e: Event) => {
  const el = e.target as HTMLInputElement
  const raw = el.value.replace(/\D/g, '').substring(0, 16)
  card.number = raw.replace(/(.{4})/g, '$1 ').trim()
}

const onExpiryInput = (e: Event) => {
  const el = e.target as HTMLInputElement
  let raw = el.value.replace(/\D/g, '')
  if (raw.length >= 2) raw = raw.substring(0, 2) + '/' + raw.substring(2, 4)
  card.expiry = raw
}

const displayCardNumber = computed(() =>
  (card.number.replace(/\s/g, '') || '').padEnd(16, '•').replace(/(.{4})/g, '$1 ').trim()
)

const handleContinue = async () => {
  if (currentStep.value === 1) {
    if (!isStep1Valid.value) return
    currentStep.value = 2
  } else if (currentStep.value === 2) {
    await processPayment()
  }
}

const processPayment = async () => {
  isProcessing.value = true
  try {
    // 1. Tu API de checkout (descomenta cuando tengas el backend):
    // const orderItems = cartStore.items.map(item => ({
    //   productId: item.product.productId || (item.product as any).id,
    //   quantity: item.quantity,
    // }))
    // await checkoutApi.processPurchase(orderItems)

    const orderId = `TS-${Date.now().toString(36).toUpperCase()}`
    generatedOrderId.value = orderId

    // 2. Intentar enviar email — si falla, la compra igual avanza
    try {
      await $fetch('/api/send-receipt', {
        method: 'POST',
        body: {
          buyerName: `${buyer.firstName} ${buyer.lastName}`,
          buyerEmail: buyer.email,
          orderId,
          paymentMethod: activePayMethod.value,
          total: cartStore.totalPrice,
          items: cartStore.items.map(item => ({
            name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      })
    } catch (emailErr: any) {
      // Email falló pero la compra fue exitosa — solo logeamos
      console.warn('[PaymentModal] Email no enviado:', emailErr.message)
      // Opcional: mostrar aviso suave al usuario
      toast.add({
        title: 'Compra exitosa',
        description: 'No pudimos enviar el correo de confirmación, pero tu pedido fue registrado.',
        icon: 'i-lucide-info',
        color: 'warning',
      })
    }

    // 3. Limpiar carrito y avanzar independientemente del email
    await productStore.fetchProducts()
    cartStore.clearCart()
const ordersStore = useOrdersStore()
ordersStore.addOrder({
  orderId,
  buyerName: `${buyer.firstName} ${buyer.lastName}`,
  buyerEmail: buyer.email,
  paymentMethod: activePayMethod.value,
  total: cartStore.totalPrice,
  items: cartStore.items.map(item => ({
    name: item.product.name,
    quantity: item.quantity,
    price: item.product.price,
    category: item.product.category,
  })),
})

    currentStep.value = 3
    emit('success', orderId)

  } catch (err: any) {
    toast.add({
      title: 'Error en el pago',
      description: err.message || 'Ocurrió un error al procesar tu compra.',
      icon: 'i-lucide-x-circle',
      color: 'error',
    })
  } finally {
    isProcessing.value = false
  }
}

// Reset on close
watch(open, (val) => {
  if (!val) {
    setTimeout(() => {
      currentStep.value = 1
      isProcessing.value = false
      isFlipped.value = false
      Object.assign(buyer, { firstName: '', lastName: '', email: '', phone: '', city: '', document: '' })
      Object.assign(card, { number: '', name: '', expiry: '', cvv: '' })
    }, 400)
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{
      content: 'bg-[#0C1223] border border-white/[0.09] rounded-[22px] p-0 overflow-hidden max-w-[480px] shadow-2xl shadow-black/70',
      overlay: 'bg-black/75',
    }"
  >
    <template #content>
      <div class="flex flex-col max-h-[92vh] font-sans">

        <!-- HEADER -->
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] flex items-center justify-center">
              <UIcon name="i-lucide-credit-card" class="size-4 text-white" />
            </div>
            <div>
              <h2 class="font-display font-extrabold text-[17px] text-[#E8EDF8] tracking-tight leading-none">Finalizar pago</h2>
              <p class="text-[11px] text-white/35 mt-0.5">Transacción segura y cifrada</p>
            </div>
          </div>
          <button
            class="w-7 h-7 rounded-[8px] bg-white/5 border border-white/8 flex items-center justify-center text-white/35 hover:bg-white/10 hover:text-white/60 transition-all"
            @click="open = false"
          >
            <UIcon name="i-lucide-x" class="size-3.5" />
          </button>
        </div>

        <!-- STEPS INDICATOR -->
        <div v-if="currentStep < 3" class="flex items-center px-5 py-3.5 border-b border-white/[0.06] flex-shrink-0">
          <template v-for="(label, idx) in ['Mis datos', 'Pago', 'Confirmación']" :key="idx">
            <div class="flex items-center gap-2">
              <div
                class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all duration-300"
                :class="{
                  'bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] text-white': idx + 1 < currentStep,
                  'bg-[#00C9FF]/15 border-2 border-[#00C9FF] text-[#00C9FF]': idx + 1 === currentStep,
                  'bg-white/5 border border-white/12 text-white/25': idx + 1 > currentStep,
                }"
              >
                {{ idx + 1 < currentStep ? '✓' : idx + 1 }}
              </div>
              <span
                class="text-[11px] font-semibold transition-colors duration-300"
                :class="{
                  'text-white/45': idx + 1 < currentStep,
                  'text-[#00C9FF]': idx + 1 === currentStep,
                  'text-white/20': idx + 1 > currentStep,
                }"
              >{{ label }}</span>
            </div>
            <div
              v-if="idx < 2"
              class="flex-1 h-px mx-3 transition-colors duration-500"
              :class="idx + 1 < currentStep ? 'bg-[#00C9FF]/40' : 'bg-white/8'"
            />
          </template>
        </div>

        <!-- BODY -->
        <div class="overflow-y-auto px-5 py-5 flex flex-col gap-4">

          <!-- ── STEP 1: BUYER DATA ── -->
          <template v-if="currentStep === 1">
            <div>
              <p class="text-[10px] font-bold tracking-[0.1em] uppercase text-[#00C9FF]/70">👤 Información del comprador</p>
              <p class="text-[11px] text-white/30 mt-1">Recibirás el comprobante de compra en tu correo</p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Nombre</p>
                <input v-model="buyer.firstName" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20" placeholder="Juan" />
              </div>
              <div>
                <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Apellido</p>
                <input v-model="buyer.lastName" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20" placeholder="García" />
              </div>
            </div>

            <div>
              <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Correo electrónico</p>
              <input
                v-model="buyer.email"
                type="email"
                class="w-full h-[42px] bg-white/[0.04] border rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none transition-colors placeholder-white/20"
                :class="buyer.email ? (isEmailValid ? 'border-emerald-500/40 focus:border-emerald-500/60' : 'border-red-500/40 focus:border-red-500/60') : 'border-white/[0.09] focus:border-[#00C9FF]/45'"
                placeholder="tu@correo.com"
              />
              <Transition enter-active-class="transition-all duration-200" enter-from-class="opacity-0 -translate-y-1" enter-to-class="opacity-100 translate-y-0">
                <div v-if="isEmailValid" class="flex items-center gap-1.5 mt-1.5 text-[11px] text-emerald-400/80">
                  <UIcon name="i-lucide-mail-check" class="size-3.5" />
                  El comprobante será enviado aquí
                </div>
              </Transition>
            </div>

            <div>
              <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Teléfono <span class="text-white/20 normal-case tracking-normal">(opcional)</span></p>
              <input v-model="buyer.phone" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20" placeholder="+57 300 000 0000" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Ciudad</p>
                <input v-model="buyer.city" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20" placeholder="Bogotá" />
              </div>
              <div>
                <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Documento</p>
                <input v-model="buyer.document" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20" placeholder="CC 12345678" />
              </div>
            </div>

            <!-- Order summary -->
            <div class="bg-white/[0.02] border border-white/[0.06] rounded-[14px] p-4 flex flex-col gap-2">
              <div v-for="item in cartStore.items" :key="item.product.productId" class="flex justify-between items-center">
                <span class="text-[12px] text-white/40 truncate max-w-[60%]">{{ item.product.name }} ×{{ item.quantity }}</span>
                <span class="text-[12px] text-white/60 font-medium">{{ formatPrice(item.product.price * item.quantity) }}</span>
              </div>
              <div class="h-px bg-white/[0.05] my-1" />
              <div class="flex justify-between items-center">
                <span class="text-[13px] text-white/55 font-medium">Total</span>
                <span class="font-display font-extrabold text-[18px] text-white">
                  <span class="text-[#00C9FF]">$</span>{{ formatPrice(cartStore.totalPrice).replace(/[$COP\s]/g,'').trim() }}
                </span>
              </div>
            </div>

            <!-- Email notice -->
            <div class="flex items-start gap-3 p-3.5 bg-[#00C9FF]/[0.04] border border-[#00C9FF]/15 rounded-[12px]">
              <UIcon name="i-lucide-mail" class="size-4 text-[#00C9FF]/70 flex-shrink-0 mt-0.5" />
              <p class="text-[11px] text-white/40 leading-relaxed">
                Al completar tu compra recibirás un <strong class="text-[#00C9FF] font-semibold">correo de confirmación</strong> con el resumen del pedido, número de orden y estado del envío.
              </p>
            </div>
          </template>

          <!-- ── STEP 2: PAYMENT ── -->
          <template v-else-if="currentStep === 2">
            <div>
              <p class="text-[10px] font-bold tracking-[0.1em] uppercase text-[#00C9FF]/70">💳 Método de pago</p>
              <p class="text-[11px] text-white/30 mt-1">Hola <strong class="text-white/55">{{ buyer.firstName }}</strong>, elige cómo pagar</p>
            </div>

            <!-- Method tabs -->
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="m in [{ id: 'card', icon: 'i-lucide-credit-card', label: 'Tarjeta' }, { id: 'pse', icon: 'i-lucide-landmark', label: 'PSE' }, { id: 'link', icon: 'i-lucide-link', label: 'Link' }]"
                :key="m.id"
                class="py-3 rounded-[12px] border flex flex-col items-center gap-1.5 transition-all"
                :class="activePayMethod === m.id
                  ? 'bg-[#00C9FF]/10 border-[#00C9FF]/35 text-[#00C9FF]'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:text-white/60'"
                @click="activePayMethod = m.id as PaymentMethod"
              >
                <UIcon :name="m.icon" class="size-5" />
                <span class="text-[11px] font-semibold">{{ m.label }}</span>
              </button>
            </div>

            <!-- Card fields -->
            <template v-if="activePayMethod === 'card'">
              <!-- Mini card preview -->
              <div style="perspective:800px" class="h-[140px] cursor-pointer" @click="isFlipped = !isFlipped">
                <div class="relative w-full h-full transition-transform duration-700" style="transform-style:preserve-3d" :style="{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)' }">
                  <div class="absolute inset-0 rounded-[16px] p-5 flex flex-col justify-between" style="backface-visibility:hidden;background:linear-gradient(135deg,#1a1f35,#0d1627);border:1px solid rgba(255,255,255,0.1)">
                    <div class="flex justify-between items-start">
                      <div class="w-9 h-6 rounded-[3px] flex flex-col gap-0.5 p-1" style="background:linear-gradient(135deg,#FFD700,#FFA500)">
                        <div class="h-px bg-black/30 rounded" /><div class="h-px bg-black/30 rounded" /><div class="h-px bg-black/30 rounded" />
                      </div>
                      <span class="font-display font-bold text-[14px] text-white/85 tracking-wider">VISA</span>
                    </div>
                    <div class="font-mono text-[13px] text-white/80 tracking-[0.12em]">{{ displayCardNumber }}</div>
                    <div class="flex justify-between items-end">
                      <div>
                        <div class="text-[7px] text-white/35 uppercase tracking-wider mb-0.5">Titular</div>
                        <div class="font-mono text-[10px] text-white/75">{{ card.name.toUpperCase() || 'NOMBRE APELLIDO' }}</div>
                      </div>
                      <div>
                        <div class="text-[7px] text-white/35 uppercase tracking-wider mb-0.5">Vence</div>
                        <div class="font-mono text-[10px] text-white/75">{{ card.expiry || 'MM/AA' }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="absolute inset-0 rounded-[16px] flex flex-col justify-center" style="backface-visibility:hidden;transform:rotateY(180deg);background:linear-gradient(135deg,#162035,#0d1627);border:1px solid rgba(255,255,255,0.1)">
                    <div class="h-9 mb-4" style="background:rgba(0,0,0,0.5)" />
                    <div class="px-5 flex justify-end">
                      <div class="px-4 py-1.5 rounded-[4px] font-mono font-bold text-[13px]" style="background:rgba(255,255,255,0.9);color:#0C1223">
                        {{ card.cvv || '•••' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <p class="text-center text-[10px] text-white/20 -mt-2">Toca para ver el CVV</p>

              <div class="flex flex-col gap-3">
                <div>
                  <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Número de tarjeta</p>
                  <input :value="card.number" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20 font-mono tracking-widest" placeholder="1234 5678 9012 3456" maxlength="19" @input="onCardInput" />
                </div>
                <div>
                  <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Titular</p>
                  <input v-model="card.name" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20 uppercase" placeholder="Como aparece en la tarjeta" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">Vencimiento</p>
                    <input :value="card.expiry" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20 font-mono" placeholder="MM/AA" maxlength="5" @input="onExpiryInput" />
                  </div>
                  <div>
                    <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/30 mb-1.5">CVV</p>
                    <input v-model="card.cvv" type="password" class="w-full h-[42px] bg-white/[0.04] border border-white/[0.09] rounded-[11px] px-4 text-[#E8EDF8] text-[13px] outline-none focus:border-[#00C9FF]/45 transition-colors placeholder-white/20 font-mono" placeholder="•••" maxlength="4" @focus="isFlipped = true" @blur="isFlipped = false" />
                  </div>
                </div>
              </div>
            </template>

            <!-- Total chip -->
            <div class="flex justify-between items-center p-4 bg-white/[0.02] border border-white/[0.06] rounded-[14px]">
              <span class="text-[13px] text-white/50 font-medium">Total a pagar</span>
              <span class="font-display font-extrabold text-[20px] text-white">
                <span class="text-[#00C9FF]">$</span>{{ formatPrice(cartStore.totalPrice).replace(/[$COP\s]/g,'').trim() }}
              </span>
            </div>

            <div class="flex items-center justify-center gap-2 text-[11px] text-white/20">
              <UIcon name="i-lucide-lock" class="size-3" />
              SSL 256-bit · PCI DSS Compliant
            </div>
          </template>

          <!-- ── STEP 3: SUCCESS ── -->
          <template v-else>
            <div class="flex flex-col items-center py-8 gap-4 text-center">
              <div class="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center text-4xl">
                ✅
              </div>
              <div>
                <h3 class="font-display font-extrabold text-[22px] text-white tracking-tight mb-2">¡Compra exitosa!</h3>
                <p class="text-[13px] text-white/45 leading-relaxed">
                  Hola <strong class="text-white/70">{{ buyer.firstName }}</strong>, tu pedido fue procesado. Revisa tu correo.
                </p>
              </div>
              <div class="flex items-center gap-2 px-4 py-2.5 bg-[#00C9FF]/8 border border-[#00C9FF]/20 rounded-[10px] text-[12px] font-medium text-[#00C9FF]">
                <UIcon name="i-lucide-mail-check" class="size-4" />
                {{ buyer.email }}
              </div>
              <div class="font-mono text-[13px] text-white/45 bg-white/[0.04] border border-white/[0.07] rounded-[8px] px-4 py-2">
                {{ generatedOrderId }}
              </div>
              <p class="text-[10px] text-white/20">Guarda este número de orden · Envío 3–5 días hábiles</p>
            </div>
          </template>

        </div>

        <!-- FOOTER -->
        <div v-if="currentStep < 3" class="px-5 pb-5 flex flex-col gap-2.5 flex-shrink-0">
          <button
            class="w-full py-3.5 rounded-[12px] font-medium text-[14px] flex items-center justify-center gap-2 transition-all"
            :class="[
              'bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white',
              (!isStep1Valid && currentStep === 1) || isProcessing ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-88 active:scale-[0.99]'
            ]"
            :disabled="(!isStep1Valid && currentStep === 1) || isProcessing"
            @click="handleContinue"
          >
            <UIcon v-if="isProcessing" name="i-lucide-loader-2" class="size-4 animate-spin" />
            <UIcon v-else-if="currentStep === 1" name="i-lucide-arrow-right" class="size-4" />
            <UIcon v-else name="i-lucide-credit-card" class="size-4" />
            {{ isProcessing ? 'Procesando...' : currentStep === 1 ? 'Continuar al pago' : `Pagar ${formatPrice(cartStore.totalPrice)}` }}
          </button>

          <button v-if="currentStep === 2" class="w-full py-2.5 rounded-[12px] bg-white/[0.04] border border-white/[0.09] text-white/45 text-[13px] font-medium hover:bg-white/8 hover:text-white/65 transition-all flex items-center justify-center gap-2" @click="currentStep = 1">
            <UIcon name="i-lucide-arrow-left" class="size-3.5" />
            Volver
          </button>
        </div>

        <div v-else class="px-5 pb-5">
          <button class="w-full py-3 rounded-[12px] bg-white/[0.04] border border-white/[0.09] text-white/50 text-[13px] font-medium hover:bg-white/8 transition-all" @click="open = false">
            Cerrar
          </button>
        </div>

      </div>
    </template>
  </UModal>
</template>