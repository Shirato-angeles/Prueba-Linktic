<template>
  <USlideover v-model="cartStore.isCartOpen">
    <template #content>
      <div class="flex flex-col h-full bg-[#0C1223] font-sans">

        <!-- HEADER -->
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] flex items-center justify-center text-sm">
              🛒
            </div>
            <span class="font-display font-extrabold text-[17px] text-[#E8EDF8] tracking-tight">Carrito</span>
            <span
              v-if="cartStore.items.length"
              class="bg-[#00C9FF]/15 border border-[#00C9FF]/30 text-[#00C9FF] rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
            >
              {{ cartStore.totalItems }} items
            </span>
          </div>
          <button
            class="w-7 h-7 rounded-[7px] bg-white/5 border border-white/8 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-[#E8EDF8] transition-all"
            @click="cartStore.isCartOpen = false"
          >
            <UIcon name="i-lucide-x" class="size-3.5" />
          </button>
        </div>

        <!-- BODY -->
        <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-3">

          <!-- Circuit Breaker Alert -->
          <div
            v-if="cartStore.isCircuitBreakerActive"
            class="flex gap-3 p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/20"
          >
            <UIcon name="i-lucide-shield-alert" class="size-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div class="flex-1 min-w-0">
              <p class="text-[12px] font-semibold text-amber-300 mb-0.5">Servicio no disponible</p>
              <p class="text-[11px] text-white/40 leading-relaxed">{{ cartStore.error || 'El sistema se está protegiendo. Intenta de nuevo.' }}</p>
            </div>
            <button class="text-white/25 hover:text-white/50 transition-colors" @click="cartStore.clearError">
              <UIcon name="i-lucide-x" class="size-3.5" />
            </button>
          </div>

          <!-- Error Alert -->
          <div
            v-else-if="cartStore.error"
            class="flex gap-3 p-3.5 rounded-xl bg-red-500/8 border border-red-500/20"
          >
            <UIcon name="i-lucide-alert-circle" class="size-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div class="flex-1 min-w-0">
              <p class="text-[12px] font-semibold text-red-300 mb-0.5">Error</p>
              <p class="text-[11px] text-white/40">{{ cartStore.error }}</p>
            </div>
            <button class="text-white/25 hover:text-white/50 transition-colors" @click="cartStore.clearError">
              <UIcon name="i-lucide-x" class="size-3.5" />
            </button>
          </div>

          <!-- EMPTY STATE -->
          <div v-if="cartStore.items.length === 0" class="flex-1 flex flex-col items-center justify-center gap-4 py-16">
            <div class="w-20 h-20 rounded-full bg-white/[0.03] border border-dashed border-white/10 flex items-center justify-center">
              <UIcon name="i-lucide-shopping-cart" class="size-8 text-white/15" />
            </div>
            <div class="text-center">
              <p class="text-[13px] font-medium text-white/40 mb-1">Tu carrito está vacío</p>
              <p class="text-[11px] text-white/20">Agrega productos para continuar</p>
            </div>
            <button
              class="mt-2 px-5 py-2 rounded-xl text-[12px] font-medium text-[#00C9FF] border border-[#00C9FF]/25 bg-[#00C9FF]/8 hover:bg-[#00C9FF]/14 transition-colors"
              @click="cartStore.isCartOpen = false"
            >
              Explorar catálogo
            </button>
          </div>

          <!-- ITEM LIST -->
          <template v-else>
            <p class="text-[10px] uppercase tracking-[0.08em] text-white/25 px-0.5">Productos</p>

            <div
              v-for="item in cartStore.items"
              :key="item.product.productId"
              class="flex gap-3 p-3 bg-white/[0.03] border border-white/[0.06] rounded-[14px] items-center hover:border-[#00C9FF]/20 transition-colors group"
            >
              <div class="w-14 h-14 rounded-[10px] bg-white/[0.04] flex-shrink-0 overflow-hidden">
                <img
                  :src="item.product.image"
                  :alt="item.product.name"
                  class="w-full h-full object-contain p-1"
                />
              </div>

              <div class="flex-1 min-w-0">
                <h4 class="font-display font-bold text-[12px] text-[#E8EDF8] truncate mb-0.5">
                  {{ item.product.name }}
                </h4>
                <p class="text-[11px] text-white/35 mb-1">Cantidad: {{ item.quantity }}</p>
                <p class="text-[13px] font-semibold text-[#00C9FF]">
                  {{ formatPrice(item.product.price * item.quantity) }}
                </p>
              </div>

              <button
                class="w-7 h-7 rounded-[7px] bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 transition-all flex-shrink-0"
                @click="cartStore.removeItem(item.product.productId)"
              >
                <UIcon name="i-lucide-trash-2" class="size-3.5" />
              </button>
            </div>
          </template>
        </div>

        <!-- FOOTER -->
        <div
          v-if="cartStore.items.length > 0"
          class="border-t border-white/[0.06] p-4 flex flex-col gap-3"
        >
          <!-- Shipping Address -->
          <div
            v-if="authStore.isAuthenticated && authStore.user?.address"
            class="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3"
          >
            <div class="flex items-center gap-1.5 text-[10px] text-white/35 uppercase tracking-widest mb-2">
              <UIcon name="i-lucide-map-pin" class="size-3" />
              Dirección de envío
            </div>
            <p class="text-[12px] font-medium text-[#E8EDF8]">{{ authStore.user.address }}</p>
            <p class="text-[11px] text-white/35 mt-0.5">{{ authStore.user.city }}, {{ authStore.user.postal_code }}</p>
          </div>

          <!-- Total -->
          <div class="flex items-end justify-between px-0.5">
            <div>
              <p class="text-[11px] text-white/35 mb-0.5">Total a pagar</p>
              <p class="font-display font-extrabold text-[24px] text-white tracking-tight leading-none">
                {{ formatPrice(cartStore.totalPrice) }}
              </p>
            </div>
            <p class="text-[11px] text-white/25">{{ cartStore.totalItems }} productos</p>
          </div>

          <!-- CTA autenticado -->
          <button
            v-if="authStore.isAuthenticated"
            class="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white font-medium text-[14px] flex items-center justify-center gap-2 hover:opacity-88 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="cartStore.loading"
            @click="handleCheckout"
          >
            <UIcon v-if="cartStore.loading" name="i-lucide-loader-2" class="size-4 animate-spin" />
            <UIcon v-else name="i-lucide-credit-card" class="size-4" />
            {{ cartStore.loading ? 'Procesando...' : 'Finalizar compra' }}
          </button>

          <!-- CTA no autenticado -->
          <template v-else>
            <button
              class="w-full py-3.5 rounded-xl bg-white/5 border border-white/10 text-white/70 font-medium text-[14px] flex items-center justify-center gap-2 hover:bg-white/8 transition-all"
              @click="goToLogin"
            >
              <UIcon name="i-lucide-log-in" class="size-4" />
              Iniciar sesión para comprar
            </button>
            <p class="text-[11px] text-center text-white/25">
              Necesitas una cuenta para finalizar tu compra
            </p>
          </template>
        </div>
      </div>
    </template>
  </USlideover>

  <PaymentSuccessModal
    v-model:open="showSuccessModal"
    :total-amount="lastPurchaseTotal"
    :item-count="lastPurchaseCount"
  />
</template>

<script setup lang="ts">
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'

const cartStore = useCartStore()
const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const showSuccessModal = ref(false)
const lastPurchaseTotal = ref(0)
const lastPurchaseCount = ref(0)

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(price)
}

const goToLogin = () => {
  cartStore.isCartOpen = false
  router.push('/auth/login')
}

const handleCheckout = async () => {
  console.log('--- Iniciando Checkout ---')
  console.log('Total a pagar:', cartStore.totalPrice)
  console.log('Items en carrito:', cartStore.totalItems)

  lastPurchaseTotal.value = cartStore.totalPrice
  lastPurchaseCount.value = cartStore.totalItems

  try {
    console.log('Enviando petición al backend...')
    await cartStore.checkout()
    
    console.log('¡Respuesta del servidor exitosa!')
    
    // Aquí es donde deberíamos forzar la recarga de productos
    console.log('Cerrando carrito y mostrando modal de éxito...')
    cartStore.isCartOpen = false
    showSuccessModal.value = true

    // OPCIONAL: Si quieres que el stock se actualice sin F5, 
    // podrías llamar a la función que carga los productos aquí:
    // await productStore.fetchProducts() 

  } catch (error: any) {
    console.error('Error detectado en handleCheckout:', error)
   
  }
}

onMounted(async () => {
  await authStore.fetchUser()
})
</script>