<script setup lang="ts">
const salesStore = useSalesStore()

// Cargar datos al montar la página
onMounted(() => {
  salesStore.fetchSales()
})

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)
}
</script>

<template>
  <UContainer class="py-8">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold">Historial de Ventas</h1>
      <UButton icon="i-lucide-refresh-cw" @click="salesStore.fetchSales" :loading="salesStore.loading">
        Actualizar
      </UButton>
    </div>

    <div v-if="salesStore.loading" class="space-y-4">
      <USkeleton class="h-12 w-full" v-for="i in 5" :key="i" />
    </div>

    <UAlert
      v-else-if="salesStore.error"
      icon="i-lucide-alert-circle"
      color="destructive"
      variant="outline"
      title="Error de Conexión"
      :description="salesStore.error"
    />

    <div v-else-if="salesStore.sales.length === 0" class="text-center py-20">
      <UIcon name="i-lucide-shopping-cart" class="size-12 mx-auto text-muted mb-4" />
      <p>No hay ventas registradas todavía.</p>
    </div>

    <div v-else class="overflow-x-auto border rounded-lg">
      <table class="w-full text-sm text-left">
        <thead class="bg-muted text-muted-foreground uppercase text-xs">
          <tr>
            <th class="px-6 py-3">ID Orden</th>
            <th class="px-6 py-3">Producto</th>
            <th class="px-6 py-3">Cantidad</th>
            <th class="px-6 py-3">Total</th>
            <th class="px-6 py-3">Fecha</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="sale in salesStore.sales" :key="sale.id" class="bg-card hover:bg-muted/50 transition-colors">
            <td class="px-6 py-4 font-mono text-xs">{{ sale.id }}</td>
            <td class="px-6 py-4 font-medium">{{ sale.attributes.productName }}</td>
            <td class="px-6 py-4">{{ sale.attributes.quantity }}</td>
            <td class="px-6 py-4">{{ formatCurrency(sale.attributes.totalPrice) }}</td>
            <td class="px-6 py-4 text-muted">{{ new Date(sale.attributes.createdAt).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </UContainer>
</template>