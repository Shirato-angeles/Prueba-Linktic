<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useProductsStore } from '../stores/products'

const store = useProductsStore()

const searchQuery = ref(store?.searchQuery || '')
const selectedCategory = ref(store?.selectedCategory || 'Todos')
const priceRange = ref([
  store?.priceRange?.min || 0,
  store?.priceRange?.max || 3000,
])

const categoryItems = computed(() => ['Todos', ...store.categories])

let timeoutId: ReturnType<typeof setTimeout> | null = null
const debouncedSearch = (value: string) => {
  if (timeoutId) clearTimeout(timeoutId)
  timeoutId = setTimeout(() => store.setSearchQuery(value), 300)
}

watch(searchQuery, debouncedSearch)
watch(selectedCategory, (value) => store.setCategory(value))
watch(priceRange, (value) => store.setPriceRange(value[0], value[1]), { deep: true })

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price)

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = 'Todos'
  priceRange.value = [0, store.maxPrice]
  store.setSearchQuery('')
  store.setCategory('Todos')
  store.setPriceRange(0, store.maxPrice)
}

const hasActiveFilters = computed(() =>
  searchQuery.value !== '' ||
  selectedCategory.value !== 'Todos' ||
  priceRange.value[0] !== 0 ||
  priceRange.value[1] !== store.maxPrice
)

const productCount = computed(() => store.products?.length || 0)
</script>

<template>
  <div class="bg-white/[0.02] border border-white/[0.07] rounded-[18px] p-5 flex flex-col gap-5 font-sans">

    <!-- ROW 1: Search + Sort -->
    <div class="flex gap-3 flex-wrap">
      <div class="flex-1 min-w-[180px] relative">
        <UIcon
          name="i-lucide-search"
          class="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-white/25 pointer-events-none z-10"
        />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar productos..."
          class="w-full h-[42px] pl-10 pr-4 bg-white/[0.04] border border-white/[0.09] rounded-[11px] text-[#E8EDF8] text-[13px] placeholder-white/25 outline-none focus:border-[#00C9FF]/40 transition-colors font-sans"
        />
      </div>

      <select
        class="h-[42px] px-4 bg-white/[0.04] border border-white/[0.09] rounded-[11px] text-[#E8EDF8] text-[13px] outline-none appearance-none min-w-[160px] cursor-pointer hover:border-white/20 transition-colors"
      >
        <option class="bg-[#0C1223]">Precio: menor a mayor</option>
        <option class="bg-[#0C1223]">Precio: mayor a menor</option>
        <option class="bg-[#0C1223]">Relevancia</option>
        <option class="bg-[#0C1223]">Más recientes</option>
      </select>
    </div>

    <!-- ROW 2: Category pills -->
    <div class="flex gap-2 flex-wrap items-center">
      <p class="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/25 mr-1">Categoría</p>
      <button
        v-for="cat in categoryItems"
        :key="cat"
        class="px-3.5 py-1.5 rounded-full text-[12px] font-medium border transition-all duration-150"
        :class="selectedCategory === cat
          ? 'bg-[#00C9FF]/12 border-[#00C9FF]/40 text-[#00C9FF]'
          : 'bg-transparent border-white/[0.09] text-white/45 hover:border-white/20 hover:text-white/70'"
        @click="selectedCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <!-- ROW 3: Price range -->
    <div class="flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <p class="text-[11px] font-semibold tracking-[0.07em] uppercase text-white/35">
          Rango de precio
        </p>
        <span class="font-display font-bold text-[13px] text-[#00C9FF] bg-[#00C9FF]/10 border border-[#00C9FF]/20 rounded-[8px] px-2.5 py-1 leading-none">
          {{ formatPrice(priceRange[0]) }} — {{ formatPrice(priceRange[1]) }}
        </span>
      </div>

      <USlider
        v-model="priceRange"
        :min="0"
        :max="store.maxPrice"
        :step="50"
        class="[&_.slider-track]:bg-white/8 [&_.slider-range]:bg-gradient-to-r [&_.slider-range]:from-[#00C9FF] [&_.slider-range]:to-[#7B61FF] [&_.slider-thumb]:border-[#00C9FF] [&_.slider-thumb]:shadow-[0_0_8px_rgba(0,201,255,0.4)]"
      />
    </div>

    <!-- FOOTER: Results count + Clear -->
    <div class="flex items-center justify-between pt-3.5 border-t border-white/[0.05]">
      <div class="flex items-center gap-2 text-[12px] text-white/30">
        <span class="font-display font-bold text-[14px] text-[#00C9FF]">{{ productCount }}</span>
        producto{{ productCount !== 1 ? 's' : '' }} encontrado{{ productCount !== 1 ? 's' : '' }}
      </div>

      <Transition
        enter-active-class="transition-all duration-200"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition-all duration-150"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <button
          v-if="hasActiveFilters"
          class="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] bg-red-500/8 border border-red-500/20 text-red-400 text-[12px] font-medium hover:bg-red-500/14 transition-colors"
          @click="clearFilters"
        >
          <UIcon name="i-lucide-x" class="size-3.5" />
          Limpiar filtros
        </button>
      </Transition>
    </div>
  </div>
</template>