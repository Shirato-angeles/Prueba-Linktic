<script setup lang="ts">
import { useOrdersStore } from '~/stores/orders'

const ordersStore = useOrdersStore()
const search = ref('')

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n)

const filtered = computed(() =>
  ordersStore.orders.filter(o =>
    o.orderId?.toLowerCase().includes(search.value.toLowerCase()) ||
    o.buyerName?.toLowerCase().includes(search.value.toLowerCase())
  )
)
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- KPIs -->
    <div class="grid grid-cols-3 gap-3">
      <div v-for="kpi in [
        { label: 'Total vendido', value: fmt(ordersStore.totalRevenue), color: '#34D399' },
        { label: 'Ticket promedio', value: fmt(ordersStore.avgTicket), color: '#00C9FF' },
        { label: 'Órdenes pendientes', value: String(ordersStore.pendingOrders), color: '#F59E0B' },
      ]" :key="kpi.label"
        class="bg-white/[0.03] border border-white/[0.07] rounded-[14px] p-4"
      >
        <p class="text-[11px] text-white/35 mb-1.5">{{ kpi.label }}</p>
        <p class="font-display font-extrabold text-[20px] tracking-tight" :style="{ color: kpi.color }">{{ kpi.value }}</p>
      </div>
    </div>

    <!-- Orders table -->
    <div class="bg-white/[0.02] border border-white/[0.06] rounded-[16px] overflow-hidden">
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/[0.05]">
        <p class="font-display font-bold text-[14px] text-[#E8EDF8]">
          Historial de ventas
          <span class="text-[11px] text-white/30 font-sans font-normal ml-2">{{ filtered.length }} órdenes</span>
        </p>
        <div class="relative">
          <UIcon name="i-lucide-search" class="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/25 pointer-events-none" />
          <input
            v-model="search"
            class="h-[34px] pl-9 pr-4 bg-white/[0.04] border border-white/[0.09] rounded-[9px] text-[#E8EDF8] text-[12px] outline-none focus:border-[#00C9FF]/40 transition-colors placeholder-white/20 w-[200px]"
            placeholder="Buscar orden o comprador..."
          />
        </div>
      </div>

      <div class="flex flex-col gap-2 p-4">
        <div
          v-for="order in filtered"
          :key="order.orderId"
          class="flex items-center gap-3 p-3.5 bg-white/[0.02] border border-white/[0.05] rounded-[13px] hover:border-[#00C9FF]/15 transition-colors"
        >
          <span class="font-mono text-[11px] text-[#00C9FF]/70 min-w-[120px]">{{ order.orderId }}</span>

          <div class="flex-1 min-w-0">
            <p class="text-[13px] font-semibold text-[#E8EDF8] truncate">{{ order.buyerName }}</p>
            <p class="text-[11px] text-white/30 truncate">
              {{ order.items?.map((i: any) => `${i.name} ×${i.quantity}`).join(', ') }}
            </p>
          </div>

          <span class="font-mono font-bold text-[13px] text-white min-w-[110px] text-right">{{ fmt(order.total) }}</span>

          <span
            class="text-[10px] font-semibold px-2.5 py-1 rounded-full border flex-shrink-0"
            :class="order.status === 'completed'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
              : 'bg-amber-500/10 border-amber-500/25 text-amber-400'"
          >
            {{ order.status === 'completed' ? 'Completada' : 'Pendiente' }}
          </span>
        </div>

        <div v-if="filtered.length === 0" class="flex flex-col items-center py-12 gap-3">
          <UIcon name="i-lucide-search-x" class="size-8 text-white/15" />
          <p class="text-[13px] text-white/30">No hay órdenes que coincidan</p>
        </div>
      </div>
    </div>
  </div>
</template>