<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Product } from '../stores/products'
import { useProductsStore } from '../stores/products'
import ProfileModal from './Profile.vue'

const store = useProductsStore()
const isProfileOpen = ref(false)
const selectedProduct = ref<Product | null>(null)
const isPurchaseModalOpen = ref(false)

const openPurchaseModal = (product: Product) => {
  selectedProduct.value = product
  isPurchaseModalOpen.value = true
}

onMounted(async () => {
  await store.fetchProducts()
})
</script>

<template>
  <div class="min-h-screen bg-[#080D1A] text-[#E8EDF8] font-sans">

    <!-- HEADER -->
    <header
      class="sticky top-0 z-50 backdrop-blur-xl bg-[#0C1223]/90 border-b border-white/[0.07] px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div
          class="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] flex items-center justify-center text-sm shadow-lg shadow-cyan-500/20">
          ⚡
        </div>
        <span class="font-display font-extrabold text-lg tracking-tight">
          Tech<span class="text-[#00C9FF]">Store</span>
        </span>
      </div>

      <div class="flex items-center gap-2">
      
        <button
          class="w-[42px] h-[42px] rounded-[11px] bg-white/[0.05] border border-white/[0.09] flex items-center justify-center hover:bg-white/[0.09] hover:border-[#7B61FF]/25 transition-all group"
          @click="isProfileOpen = true">
          <UIcon name="i-lucide-user" class="size-[18px] text-white/60 group-hover:text-white/90 transition-colors" />
        </button>
        <CartSummary />
      </div>
    </header>

    <UMain>
      <UContainer class="py-10 px-6">

        <!-- HERO ROW -->
        <div class="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p class="text-xs font-semibold tracking-widest text-[#00C9FF] uppercase mb-2 opacity-80">Catálogo</p>
            <h1 class="font-display font-extrabold text-4xl md:text-5xl tracking-tighter leading-tight text-white">
              Premium<br>
              <span class="bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] bg-clip-text text-transparent">
                Tech Store
              </span>
            </h1>
          </div>

          <div class="flex gap-3">
            <div class="bg-[#00C9FF]/8 border border-[#00C9FF]/20 rounded-xl px-5 py-3 text-center min-w-[72px]">
              <div class="font-display font-bold text-2xl text-[#00C9FF]">
                {{ store.loading ? '—' : store.filteredProducts.length }}
              </div>
              <div class="text-[10px] text-white/40 font-medium uppercase tracking-widest mt-0.5">Productos</div>
            </div>
            <div class="bg-[#7B61FF]/8 border border-[#7B61FF]/20 rounded-xl px-5 py-3 text-center min-w-[72px]">
              <div class="font-display font-bold text-2xl text-[#7B61FF]">
                {{ store.loading ? '—' : store.totalPages }}
              </div>
              <div class="text-[10px] text-white/40 font-medium uppercase tracking-widest mt-0.5">Páginas</div>
            </div>
          </div>
        </div>

        <!-- FILTER BAR -->
        <div class="mb-8 bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 backdrop-blur-sm">
          <CatalogFilters />
        </div>

        <!-- ── ERROR: Circuit Breaker ── -->
        <div v-if="store.isCircuitBreakerActive"
          class="mb-8 flex gap-4 p-5 bg-amber-500/[0.06] border border-amber-500/20 rounded-2xl">
          <div class="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
            <UIcon name="i-lucide-shield-alert" class="size-5 text-amber-400" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-display font-bold text-[14px] text-amber-300 mb-1">Servicio temporalmente no disponible</p>
            <p class="text-[12px] text-amber-400/60 leading-relaxed">{{ store.error }}</p>
          </div>
          <button
            class="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[12px] font-medium hover:bg-amber-500/18 transition-colors self-start flex-shrink-0"
            @click="store.retryAfterCircuitBreaker()">
            <UIcon name="i-lucide-refresh-cw" class="size-3.5" />
            Reintentar
          </button>
        </div>

        <!-- ── ERROR: Conexión ── -->
        <div v-else-if="store.error && !store.loading"
          class="mb-8 flex gap-4 p-5 bg-red-500/[0.06] border border-red-500/20 rounded-2xl">
          <div class="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
            <UIcon name="i-lucide-wifi-off" class="size-5 text-red-400" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-display font-bold text-[14px] text-red-300 mb-1">Error de conexión</p>
            <p class="text-[12px] text-red-400/60 leading-relaxed">{{ store.error }}</p>
          </div>
          <button
            class="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-[12px] font-medium hover:bg-red-500/18 transition-colors self-start flex-shrink-0"
            @click="store.fetchProducts()">
            <UIcon name="i-lucide-refresh-cw" class="size-3.5" />
            Reintentar
          </button>
        </div>

        <!-- ── SKELETON LOADER ── -->
        <div v-if="store.loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <div v-for="i in 8" :key="i" class="rounded-[18px] overflow-hidden"
            :style="{ animationDelay: `${i * 80}ms` }">
            <!-- imagen skeleton -->
            <div class="h-44 animate-pulse"
              :style="{ background: 'rgba(255,255,255,0.04)', animationDelay: `${i * 80}ms` }" />
            <!-- body skeleton -->
            <div class="p-4 flex flex-col gap-3" style="background:rgba(255,255,255,0.03)">
              <div class="h-3 rounded-full animate-pulse w-3/4"
                :style="{ background: 'rgba(255,255,255,0.06)', animationDelay: `${i * 80}ms` }" />
              <div class="h-2.5 rounded-full animate-pulse w-full"
                :style="{ background: 'rgba(255,255,255,0.04)', animationDelay: `${(i * 80) + 40}ms` }" />
              <div class="h-2.5 rounded-full animate-pulse w-2/3"
                :style="{ background: 'rgba(255,255,255,0.04)', animationDelay: `${(i * 80) + 80}ms` }" />
              <div class="flex justify-between items-center mt-1">
                <div class="h-5 rounded-full animate-pulse w-1/3"
                  :style="{ background: 'rgba(0,201,255,0.08)', animationDelay: `${i * 80}ms` }" />
                <div class="h-8 w-20 rounded-[10px] animate-pulse"
                  :style="{ background: 'rgba(255,255,255,0.05)', animationDelay: `${i * 80}ms` }" />
              </div>
            </div>
          </div>
        </div>

        <!-- ── PRODUCT GRID ── -->
        <div v-else-if="store.filteredProducts.length > 0">
          <!-- Todos los productos filtrados, sin paginación — scroll natural -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-10">
            <TransitionGroup tag="div" class="contents" enter-active-class="transition-all duration-300"
              enter-from-class="opacity-0 translate-y-4" enter-to-class="opacity-100 translate-y-0">
              <ProductCard v-for="product in store.filteredProducts" :key="product.productId" :product="product"
                @buy="openPurchaseModal" />
            </TransitionGroup>
          </div>

          <!-- Resultado count al fondo -->
          <div class="flex justify-center pb-4">
            <p class="text-[12px] text-white/25">
              Mostrando <span class="text-white/50 font-medium">{{ store.filteredProducts.length }}</span> productos
            </p>
          </div>
        </div>

        <!-- ── EMPTY STATE ── -->
        <div v-else-if="!store.loading && !store.error" class="flex flex-col items-center justify-center py-28 gap-5">
          <div
            class="w-20 h-20 rounded-full bg-white/[0.04] border border-dashed border-white/10 flex items-center justify-center">
            <UIcon name="i-lucide-search-x" class="size-8 text-white/15" />
          </div>
          <div class="text-center">
            <p class="font-display font-bold text-xl text-white mb-2">Sin resultados</p>
            <p class="text-white/40 text-sm">Prueba cambiando los filtros o busca otro producto</p>
          </div>
          <button
            class="px-6 py-2.5 rounded-xl border border-white/10 text-white/50 text-[13px] font-medium hover:border-white/20 hover:text-white/75 transition-all"
            @click="store.resetFilters()">
            Limpiar filtros
          </button>
        </div>

      </UContainer>
    </UMain>

    <!-- FOOTER -->
    <footer class="border-t border-white/[0.06] px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-white/25 text-xs">
        <div
          class="w-5 h-5 rounded-md bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] flex items-center justify-center text-[9px]">
          ⚡</div>
        © 2026 TechStore. Todos los derechos reservados a Miguel Angel Hurtado.
      </div>
      <div class="flex items-center gap-5 text-xs text-white/25">
        <ULink to="#" class="hover:text-white/60 transition-colors">Términos</ULink>
        <ULink to="#" class="hover:text-white/60 transition-colors">Privacidad</ULink>
        <ULink to="#" class="hover:text-white/60 transition-colors">Contacto</ULink>
      </div>
    </footer>

    <ProfileModal v-model:open="isProfileOpen" />
    <CartDrawer />
    <PurchaseModal v-model:open="isPurchaseModalOpen" :product="selectedProduct" />
  </div>
</template>