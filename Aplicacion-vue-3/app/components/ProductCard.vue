<script setup lang="ts">
import type { Product } from '~/stores/products'

interface Props {
  product: Product
}

const props = defineProps<Props>()
const emit = defineEmits<{
  buy: [product: Product]
}>()

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(price)
}

const stockStatus = computed(() => {
  if (props.product.stock === 0) return 'out'
  if (props.product.stock < 10) return 'low'
  return 'ok'
})

const stockLabel = computed(() => {
  if (props.product.stock === 0) return 'Sin stock'
  if (props.product.stock < 10) return `¡Solo ${props.product.stock} restantes!`
  return `${props.product.stock} en stock`
})
</script>

<template>
  <div
    class="group relative flex flex-col rounded-[18px] overflow-hidden border transition-all duration-300 cursor-pointer"
    :class="[
      product.stock === 0
        ? 'opacity-55 border-white/7 bg-white/3 pointer-events-none'
        : 'border-white/7 bg-white/3 hover:border-[#00C9FF]/35 hover:bg-[#00C9FF]/[0.035] hover:-translate-y-1'
    ]"
  >
    <!-- IMAGE AREA -->
    <div class="relative h-44 bg-white/[0.04] flex items-center justify-center overflow-hidden">
      <img
        :src="product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=500'"
        :alt="product.name"
        class="h-36 w-full object-contain px-4 transition-transform duration-500 group-hover:scale-105 drop-shadow-xl"
        @error="(e: Event) => ((e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=500')"
      />

      <!-- Category pill -->
      <span class="absolute top-2.5 left-2.5 text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#7B61FF]/15 border border-[#7B61FF]/25 text-[#A78BFA] uppercase tracking-wide">
        {{ product.category }}
      </span>

      <!-- Stock badge -->
      <span
        v-if="product.stock === 0"
        class="absolute top-2.5 right-2.5 text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide bg-white/6 border border-white/10 text-white/40"
      >
        Agotado
      </span>
      <span
        v-else-if="product.stock < 10"
        class="absolute top-2.5 right-2.5 text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide bg-red-500/15 border border-red-500/30 text-red-400 animate-pulse"
      >
        🔥 Últimas
      </span>
    </div>

    <!-- BODY -->
    <div class="flex flex-col gap-2.5 p-4 flex-1">

      <!-- Name -->
      <h3 class="font-display font-bold text-sm text-[#E8EDF8] leading-snug truncate group-hover:text-white transition-colors">
        {{ product.name }}
      </h3>

      <!-- Description -->
      <p class="text-xs text-white/35 leading-relaxed line-clamp-2 flex-1">
        {{ product.description }}
      </p>

      <!-- Rating -->
      <div class="flex items-center gap-1.5">
        <div class="flex gap-0.5">
          <span
            v-for="i in 5"
            :key="i"
            class="inline-block w-3 h-3 transition-colors"
            :style="{
              background: i <= Math.round(product.rating) ? '#FBBF24' : 'rgba(255,255,255,0.12)',
              clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
            }"
          />
        </div>
        <span class="text-[11px] text-white/35">{{ product.rating.toFixed(1) }}</span>
      </div>

      <!-- Stock indicator -->
      <div class="flex items-center gap-1.5 text-[11px] text-white/35">
        <span
          class="w-1.5 h-1.5 rounded-full flex-shrink-0"
          :class="{
            'bg-emerald-400 shadow-[0_0_5px_#34D399]': stockStatus === 'ok',
            'bg-amber-400 shadow-[0_0_5px_#F59E0B]': stockStatus === 'low',
            'bg-white/20': stockStatus === 'out',
          }"
        />
        {{ stockLabel }}
      </div>

      <!-- Price + CTA -->
      <div class="flex items-center justify-between pt-2.5 border-t border-white/[0.06] mt-auto">
        <div>
          <div class="text-[10px] text-white/25 mb-0.5">Precio</div>
          <span class="font-display font-extrabold text-base text-white tracking-tight">
            {{ formatPrice(product.price) }}
          </span>
        </div>

        <button
          :disabled="product.stock === 0"
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-[12px] font-medium text-white transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
          :class="product.stock > 0 ? 'bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] hover:opacity-85 active:scale-95' : 'bg-white/7'"
          @click.stop="emit('buy', product)"
        >
          <UIcon name="i-lucide-shopping-cart" class="size-3.5" />
          {{ product.stock === 0 ? 'Agotado' : 'Comprar' }}
        </button>
      </div>
    </div>
  </div>
</template>