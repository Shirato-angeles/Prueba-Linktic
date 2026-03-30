import { defineStore } from 'pinia'
import type { Product } from './products'
import { checkoutApi } from '~/utils/api'

export interface CartItem {
  product: Product
  quantity: number
}

interface CartState {
  items: CartItem[]
  isCartOpen: boolean
  loading: boolean
  error: string | null
  isCircuitBreakerActive: boolean
  lastOrderId: string | null
}

export const useCartStore = defineStore('cart', {
  state: (): CartState => ({
    items: [],
    isCartOpen: false,
    loading: false,
    error: null,
    isCircuitBreakerActive: false,
    lastOrderId: null,
  }),

  getters: {
    totalItems: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: (state) =>
      state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  },

  actions: {
    addItem(product: Product, quantity: number) {
      const existingItem = this.items.find((item) => item.product.productId === product.productId)
      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        this.items.push({ product, quantity })
      }
      this.isCartOpen = true
    },

    async checkout() {
      this.loading = true
      this.error = null
      this.isCircuitBreakerActive = false

      try {
        // Preparar items para el endpoint de inventario
        const purchaseItems = this.items.map((item) => ({
          productId: item.product.productId,
          quantity: item.quantity,
        }))

        // Llamar al backend para procesar la compra con productId y quantity
        const result = await checkoutApi.processPurchase(purchaseItems)

        this.lastOrderId = result.orderId
        this.clearCart()
        this.isCartOpen = false

        return { success: true, orderId: result.orderId }
      } catch (err: any) {
        console.error('[checkout] Error:', err)

        // Detectar si es error de Circuit Breaker (503)
        if (err.isCircuitBreaker) {
          this.isCircuitBreakerActive = true
          this.error =
            'El servicio de pagos no está disponible temporalmente. Por favor, espera unos segundos e intenta de nuevo.'
        } else if (err.isConnectionError) {
          this.error =
            'No se pudo conectar con el servidor. Verifica que el backend esté activo en http://localhost:8081'
        } else if (err.isTimeout) {
          this.error = 'La solicitud de pago tardó demasiado. Por favor, intenta de nuevo.'
        } else {
          this.error = err.response?.data?.message || err.message || 'Error al procesar el pago'
        }

        throw err
      } finally {
        this.loading = false
      }
    },

    removeItem(productId: string) {
      this.items = this.items.filter((item) => item.product.productId !== productId)
    },

    updateQuantity(productId: string, quantity: number) {
      const item = this.items.find((item) => item.product.productId === productId)
      if (item) {
        item.quantity = Math.max(1, Math.min(quantity, item.product.stock))
      }
    },

    clearCart() {
      this.items = []
    },

    toggleCart() {
      this.isCartOpen = !this.isCartOpen
    },

    clearError() {
      this.error = null
      this.isCircuitBreakerActive = false
    },
  },
})
