<script setup lang="ts">
import { useProductsStore } from '~/stores/products'
import { useOrdersStore } from '~/stores/orders'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const productsStore = useProductsStore()
const ordersStore = useOrdersStore()

const salesCanvas  = ref<HTMLCanvasElement>()
const catCanvas    = ref<HTMLCanvasElement>()
const stockCanvas  = ref<HTMLCanvasElement>()

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n)

const kpis = computed(() => ({
  revenue:    ordersStore.totalRevenue,
  orders:     ordersStore.completedOrders,
  products:   productsStore.products.length,
  conversion: ordersStore.conversionRate,
}))

// Ventas por mes (mock si no tienes el dato en el store)
const monthlySales = computed(() => ordersStore.monthlySales ?? [8.2,9.1,7.8,11.2,10.4,13.6,12.1,14.8,11.9,16.2,15.4,18.1])

// Stock top 8
const topStockProducts = computed(() =>
  [...productsStore.products]
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 8)
)

// Ventas por categoría
const salesByCategory = computed(() => {
  const map: Record<string, number> = {}
  ordersStore.orders.forEach(order => {
    order.items?.forEach((item: any) => {
      const cat = item.category ?? 'Otros'
      map[cat] = (map[cat] ?? 0) + item.price * item.quantity
    })
  })
  return map
})

onMounted(() => {
  // Sales bar chart
  new Chart(salesCanvas.value!, {
    type: 'bar',
    data: {
      labels: ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'],
      datasets: [{
        data: monthlySales.value,
        backgroundColor: 'rgba(0,201,255,0.15)',
        borderColor: '#00C9FF',
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0C1223',
          borderColor: 'rgba(0,201,255,0.3)',
          borderWidth: 1,
          titleColor: '#00C9FF',
          bodyColor: 'rgba(232,237,248,0.7)',
          callbacks: { label: (ctx) => ` $${ctx.parsed.y.toFixed(1)}M` },
        },
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(232,237,248,0.3)', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(232,237,248,0.3)', font: { size: 11 }, callback: (v) => `$${v}M` } },
      },
    },
  })

  // Category doughnut
  const catLabels = Object.keys(salesByCategory.value).length
    ? Object.keys(salesByCategory.value)
    : ['Laptops','Smartphones','Audio','Otros']
  const catData = Object.keys(salesByCategory.value).length
    ? Object.values(salesByCategory.value)
    : [34, 28, 18, 20]

  new Chart(catCanvas.value!, {
    type: 'doughnut',
    data: {
      labels: catLabels,
      datasets: [{ data: catData, backgroundColor: ['#00C9FF','#7B61FF','#34D399','#F59E0B','#F87171'], borderWidth: 0 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#0C1223', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#E8EDF8', bodyColor: 'rgba(232,237,248,0.6)' },
      },
    },
  })

  // Stock horizontal bar
  new Chart(stockCanvas.value!, {
    type: 'bar',
    data: {
      labels: topStockProducts.value.map(p => p.name.substring(0, 18)),
      datasets: [{
        data: topStockProducts.value.map(p => p.stock),
        backgroundColor: topStockProducts.value.map(p =>
          p.stock === 0 ? 'rgba(248,113,113,0.2)' : p.stock < 10 ? 'rgba(245,158,11,0.2)' : 'rgba(0,201,255,0.15)'
        ),
        borderColor: topStockProducts.value.map(p =>
          p.stock === 0 ? '#F87171' : p.stock < 10 ? '#F59E0B' : '#00C9FF'
        ),
        borderWidth: 1.5,
        borderRadius: 5,
        borderSkipped: false,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#0C1223', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, titleColor: '#E8EDF8', bodyColor: 'rgba(232,237,248,0.6)' } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(232,237,248,0.3)', font: { size: 11 } } },
        y: { grid: { display: false }, ticks: { color: 'rgba(232,237,248,0.4)', font: { size: 11 } } },
      },
    },
  })
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <p class="text-[10px] font-bold tracking-[0.1em] uppercase text-[#00C9FF]/60">Resumen general</p>

    <!-- KPIs -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div v-for="kpi in [
        { label: 'Ingresos totales',    value: fmt(kpis.revenue),         color: '#00C9FF', delta: '▲ 12.4%', up: true },
        { label: 'Órdenes completadas', value: kpis.orders.toString(),    color: '#34D399', delta: '▲ 8.1%',  up: true },
        { label: 'Productos activos',   value: kpis.products.toString(),  color: '#A78BFA', delta: '— sin cambios', up: null },
        { label: 'Conversión',          value: kpis.conversion + '%',     color: '#F59E0B', delta: '▼ 0.3%',  up: false },
      ]" :key="kpi.label"
        class="bg-white/[0.03] border border-white/[0.07] rounded-[14px] p-4"
      >
        <p class="text-[11px] text-white/35 mb-1.5">{{ kpi.label }}</p>
        <p class="font-display font-extrabold text-[22px] tracking-tight mb-1" :style="{ color: kpi.color }">{{ kpi.value }}</p>
        <p class="text-[11px]" :class="kpi.up === true ? 'text-emerald-400' : kpi.up === false ? 'text-red-400' : 'text-white/25'">
          {{ kpi.delta }}
        </p>
      </div>
    </div>

    <!-- Charts row -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <div class="lg:col-span-3 bg-white/[0.02] border border-white/[0.06] rounded-[16px] p-5">
        <div class="flex items-center justify-between mb-4">
          <p class="font-display font-bold text-[13px] text-[#E8EDF8]">Ventas por mes</p>
          <span class="text-[11px] text-white/30">COP · 2026</span>
        </div>
        <div class="relative h-[200px]">
          <canvas ref="salesCanvas" />
        </div>
      </div>

      <div class="lg:col-span-2 bg-white/[0.02] border border-white/[0.06] rounded-[16px] p-5">
        <div class="flex items-center justify-between mb-3">
          <p class="font-display font-bold text-[13px] text-[#E8EDF8]">Por categoría</p>
          <span class="text-[11px] text-white/30">% ventas</span>
        </div>
        <div class="flex flex-wrap gap-x-3 gap-y-1 mb-3">
          <span v-for="(c, i) in [['#00C9FF','Laptops'],['#7B61FF','Smartphones'],['#34D399','Audio'],['#F59E0B','Otros']]" :key="i"
            class="flex items-center gap-1.5 text-[11px] text-white/45"
          >
            <span class="w-2 h-2 rounded-[2px]" :style="{ background: c[0] }" />{{ c[1] }}
          </span>
        </div>
        <div class="relative h-[148px]">
          <canvas ref="catCanvas" />
        </div>
      </div>
    </div>

    <!-- Stock chart -->
    <div class="bg-white/[0.02] border border-white/[0.06] rounded-[16px] p-5">
      <p class="font-display font-bold text-[13px] text-[#E8EDF8] mb-4">
        Stock por producto
        <span class="text-[11px] text-white/30 font-sans font-normal ml-2">unidades disponibles</span>
      </p>
      <div class="relative" :style="{ height: `${Math.max(topStockProducts.length * 36 + 40, 200)}px` }">
        <canvas ref="stockCanvas" />
      </div>
    </div>
  </div>
</template>