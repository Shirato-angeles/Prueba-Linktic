import { defineStore } from 'pinia'

export const useSalesStore = defineStore('sales', {
  state: () => ({
    sales: [] as any[],
    loading: false,
    error: null as string | null,
  }),
  actions: {
    async fetchSales() {
      this.loading = true
      this.error = null
      try {
        // Aquí llamarías a tu API de Windows
        const data = await $fetch('/api/v1/orders') 
        this.sales = data.data // Siguiendo estándar JSON:API
      } catch (err: any) {
        this.error = 'No se pudieron cargar las ventas'
      } finally {
        this.loading = false
      }
    }
  }
})