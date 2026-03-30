<script setup lang="ts">
import { useProductsStore } from '~/stores/products'
import type { Product } from '~/stores/products'

const productsStore = useProductsStore()
const toast = useToast()
const search = ref('')
const isModalOpen = ref(false)
const editingProduct = ref<Product | null>(null)

const filtered = computed(() =>
  productsStore.products.filter(p =>
    p.name.toLowerCase().includes(search.value.toLowerCase()) ||
    p.category.toLowerCase().includes(search.value.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.value.toLowerCase())
  )
)

const stockStatus = (stock: number) => {
  if (stock === 0) return { label: 'Agotado',    class: 'text-red-400',    dot: 'bg-red-400' }
  if (stock < 10)  return { label: 'Stock bajo', class: 'text-amber-400',  dot: 'bg-amber-400' }
  return               { label: 'Activo',      class: 'text-emerald-400', dot: 'bg-emerald-400' }
}

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(n)

const openEdit = (product: Product) => {
  editingProduct.value = { ...product }
  isModalOpen.value = true
}

const openNew = () => {
  editingProduct.value = null
  isModalOpen.value = true
}

const confirmDelete = async (productId: string) => {
  if (!confirm('¿Eliminar este producto?')) return
  try {
    await productsStore.deleteProduct(productId)
    toast.add({ title: 'Producto eliminado', icon: 'i-lucide-trash-2', color: 'neutral' })
  } catch (e: any) {
    toast.add({ title: 'Error', description: e.message, color: 'error' })
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="bg-white/[0.02] border border-white/[0.06] rounded-[16px] overflow-hidden">

      <!-- Toolbar -->
      <div class="flex items-center justify-between px-5 py-4 border-b border-white/[0.05]">
        <p class="font-display font-bold text-[14px] text-[#E8EDF8]">
          Gestión de productos
          <span class="text-[11px] text-white/30 font-sans font-normal ml-2">{{ filtered.length }} registros</span>
        </p>
        <div class="flex items-center gap-3">
          <div class="relative">
            <UIcon name="i-lucide-search" class="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-white/25 pointer-events-none" />
            <input
              v-model="search"
              class="h-[34px] pl-9 pr-4 bg-white/[0.04] border border-white/[0.09] rounded-[9px] text-[#E8EDF8] text-[12px] outline-none focus:border-[#00C9FF]/40 transition-colors placeholder-white/20 w-[200px]"
              placeholder="Buscar producto..."
            />
          </div>
          <button
            class="flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white text-[12px] font-medium hover:opacity-88 transition-opacity"
            @click="openNew"
          >
            <UIcon name="i-lucide-plus" class="size-3.5" />
            Nuevo producto
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">Producto</th>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">SKU</th>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">Precio</th>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">Stock</th>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">Estado</th>
              <th class="px-5 py-3 text-left text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 border-b border-white/[0.04]">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in filtered" :key="product.productId" class="hover:bg-white/[0.02] transition-colors group">
              <td class="px-5 py-3.5 border-b border-white/[0.03]">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-[9px] bg-white/[0.04] flex-shrink-0 overflow-hidden">
                    <img :src="product.image" :alt="product.name" class="w-full h-full object-contain p-1" />
                  </div>
                  <div>
                    <p class="font-display font-bold text-[13px] text-[#E8EDF8]">{{ product.name }}</p>
                    <p class="text-[11px] text-white/35">{{ product.category }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-3.5 border-b border-white/[0.03] font-mono text-[11px] text-white/30">{{ product.sku }}</td>
              <td class="px-5 py-3.5 border-b border-white/[0.03] font-mono text-[12px] text-[#00C9FF] font-bold">{{ fmt(product.price) }}</td>
              <td class="px-5 py-3.5 border-b border-white/[0.03]">
                <span
                  class="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border"
                  :class="{
                    'bg-emerald-500/10 border-emerald-500/25 text-emerald-400': product.stock > 10,
                    'bg-amber-500/10 border-amber-500/25 text-amber-400': product.stock > 0 && product.stock <= 10,
                    'bg-red-500/10 border-red-500/25 text-red-400': product.stock === 0,
                  }"
                >
                  <span class="w-1.5 h-1.5 rounded-full" :class="{ 'bg-emerald-400': product.stock > 10, 'bg-amber-400': product.stock > 0 && product.stock <= 10, 'bg-red-400': product.stock === 0 }" />
                  {{ product.stock }} uds
                </span>
              </td>
              <td class="px-5 py-3.5 border-b border-white/[0.03]">
                <span class="text-[12px] font-medium" :class="stockStatus(product.stock).class">
                  {{ stockStatus(product.stock).label }}
                </span>
              </td>
              <td class="px-5 py-3.5 border-b border-white/[0.03]">
                <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    class="px-3 py-1.5 rounded-[7px] bg-[#00C9FF]/8 border border-[#00C9FF]/20 text-[#00C9FF] text-[11px] font-medium hover:bg-[#00C9FF]/15 transition-colors"
                    @click="openEdit(product)"
                  >Editar</button>
                  <button
                    class="px-3 py-1.5 rounded-[7px] bg-red-500/8 border border-red-500/20 text-red-400 text-[11px] font-medium hover:bg-red-500/15 transition-colors"
                    @click="confirmDelete(product.productId)"
                  >Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit/Create Modal -->
    <AdminProductModal v-model:open="isModalOpen" :product="editingProduct" />
  </div>
</template>