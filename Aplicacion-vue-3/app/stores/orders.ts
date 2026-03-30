import { defineStore } from 'pinia'

export interface Order {
  orderId: string
  buyerName: string
  buyerEmail: string
  items: { name: string; quantity: number; price: number; category?: string }[]
  total: number
  paymentMethod: string
  status: 'completed' | 'pending'
  createdAt: string
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [] as Order[],
    loading: false,
  }),

  getters: {
    totalRevenue: (state) =>
      state.orders.filter(o => o.status === 'completed').reduce((s, o) => s + o.total, 0),
    completedOrders: (state) => state.orders.filter(o => o.status === 'completed').length,
    pendingOrders:   (state) => state.orders.filter(o => o.status === 'pending').length,
    avgTicket(): number {
      const done = this.orders.filter(o => o.status === 'completed')
      return done.length ? Math.round(this.totalRevenue / done.length) : 0
    },
    conversionRate: (state) =>
      state.orders.length ? ((state.orders.filter(o => o.status === 'completed').length / state.orders.length) * 100).toFixed(1) : '0.0',
    monthlySales: (state) => {
      const months = Array(12).fill(0)
      state.orders.filter(o => o.status === 'completed').forEach(o => {
        const month = new Date(o.createdAt).getMonth()
        months[month] += o.total / 1_000_000
      })
      return months.map(v => Math.round(v * 10) / 10)
    },
  },

  actions: {
    async fetchOrders() {
      this.loading = true
      try {
        // const data = await ordersApi.getAll()
        // this.orders = data
        // Mock para demo:
        this.orders = []
      } finally {
        this.loading = false
      }
    },

    // Llamar desde PaymentModal después de procesar el pago
    addOrder(order: Omit<Order, 'status' | 'createdAt'>) {
      this.orders.unshift({
        ...order,
        status: 'completed',
        createdAt: new Date().toISOString(),
      })
    },
  },
})