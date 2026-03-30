<script setup lang="ts">
import { useCartStore } from '~/stores/cart'

const isPaymentOpen = ref(false)


const cartStore = useCartStore()
const toast = useToast()
const open = ref(false)

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(price)
}

const removeItem = (productId: number, productName: string) => {
  cartStore.removeItem(productId)
  toast.add({
    title: 'Producto eliminado',
    description: `${productName} eliminado del carrito.`,
    icon: 'i-lucide-trash-2',
    color: 'neutral',
  })
}

const isProcessing = ref(false) // Para evitar doble clic

const checkout = async () => {
  if (cartStore.items.length === 0 || isProcessing.value) return

  isProcessing.value = true
  console.log('--- Iniciando Proceso de Checkout en Store ---')

  try {
    // 1. Preparamos los datos
    const orderItems = cartStore.items.map(item => ({
      productId: item.product.productId || item.product.id,
      quantity: item.quantity
    }))

    console.log('Datos enviados al Backend:', JSON.stringify(orderItems, null, 2))

    // 2. Llamamos al backend en Windows
    const response = await checkoutApi.processPurchase(orderItems)
    console.log('Respuesta cruda del Backend:', response)

    if (response.success) {
      console.log('Éxito: El backend confirmó la compra con ID:', response.orderId)

      toast.add({
        title: '¡Compra exitosa! 🚀',
        description: `Orden ${response.orderId} procesada. Stock actualizado.`,
        icon: 'i-lucide-check-circle',
        color: 'success',
      })

      // --- EL PROBLEMA ESTÁ AQUÍ ---
      // El backend ya descontó el stock, pero tu lista de productos en el front sigue igual.
      // Tienes dos opciones para que ese "100" baje a "98":

      // Opción A: Limpiar el carrito y forzar recarga (La más limpia)
      // await productStore.fetchProducts() 
      // cartStore.clearCart()

      // Opción B: Recargar la página (La más rápida para la prueba)
      // setTimeout(() => window.location.reload(), 2000)
    }
  } catch (error: any) {
    console.error('Error en el proceso de checkout:', error)
    toast.add({
      title: 'Error en la compra',
      description: error.message || 'Ocurrió un error al procesar tu compra.',
      icon: 'i-lucide-x-circle',
      color: 'destructive',
    })
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <USlideover v-model:open="open" title="Tu carrito" side="right">
    <UButton icon="i-lucide-shopping-cart" variant="ghost" color="neutral" class="relative">
      <UChip v-if="cartStore.totalItems > 0" :text="String(cartStore.totalItems)" color="primary" size="lg" />
    </UButton>

    <template #body>
      <div v-if="cartStore.items.length === 0" class="flex flex-col items-center justify-center h-64 text-center">
        <UIcon name="i-lucide-shopping-bag" class="size-16 text-muted mb-4" />
        <p class="text-muted">Tu carrito está vacío</p>
        <p class="text-sm text-dimmed mt-1">Añade productos para comenzar</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="item in cartStore.items" :key="item.product.id" class="flex gap-3 p-3 bg-muted rounded-lg">
          <img :src="item.product.image" :alt="item.product.name" class="w-16 h-16 object-cover rounded" />
          <div class="flex-1 min-w-0">
            <h4 class="font-medium text-default text-sm truncate">
              {{ item.product.name }}
            </h4>
            <p class="text-muted text-xs">
              {{ formatPrice(item.product.price) }} x {{ item.quantity }}
            </p>
            <p class="font-semibold text-default text-sm mt-1">
              {{ formatPrice(item.product.price * item.quantity) }}
            </p>
          </div>
          <UButton icon="i-lucide-x" variant="ghost" color="neutral" size="xs"
            @click="removeItem(item.product.id, item.product.name)" />
        </div>
      </div>
    </template>

    <template #footer>
      <div v-if="cartStore.items.length > 0" class="space-y-4 w-full">
        <USeparator />
        <div class="flex justify-between text-lg font-bold text-default">
          <span>Total</span>
          <span>{{ formatPrice(cartStore.totalPrice) }}</span>
        </div>
        <button :disabled="isProcessing || cartStore.items.length === 0"
          class="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white font-medium text-[13px] flex items-center justify-center gap-2 hover:opacity-88 active:scale-[0.99] transition-all disabled:opacity-50"
          @click="isPaymentOpen = true">
          <UIcon name="i-lucide-credit-card" class="size-4" />
          Finalizar compra
        </button>
      </div>
    </template>
  </USlideover>
  <PaymentModal v-model:open="isPaymentOpen" @success="open = false" />

</template>
