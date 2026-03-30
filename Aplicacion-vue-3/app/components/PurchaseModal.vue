<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import type { Product } from '~/stores/products'
import { useCartStore } from '~/stores/cart'
import { computed, reactive, watch } from 'vue'

interface Props {
  product: Product | null
}

const props = defineProps<Props>()
const open = defineModel<boolean>('open', { default: false })

const cartStore = useCartStore()
const toast = useToast()

const schema = computed(() =>
  z.object({
    quantity: z
      .number({ message: 'Ingresa una cantidad válida' })
      .min(1, 'La cantidad mínima es 1')
      .max(props.product?.stock ?? 1, `Solo hay ${props.product?.stock ?? 0} unidades disponibles`),
  })
)

type Schema = z.output<typeof schema.value>

const state = reactive({ quantity: 1 })

watch(() => props.product, () => { state.quantity = 1 })

const formatPrice = (price: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(price)

const totalPrice = computed(() => (props.product ? props.product.price * state.quantity : 0))

const increment = () => { if (props.product && state.quantity < props.product.stock) state.quantity++ }
const decrement = () => { if (state.quantity > 1) state.quantity-- }

async function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!props.product) return
  cartStore.addItem(props.product, state.quantity)
  open.value = false
  toast.add({
    title: '¡Añadido!',
    description: `${props.product.name} se agregó al carrito`,
    color: 'success',
    icon: 'i-lucide-shopping-cart',
  })
}
</script>

<template>
  <UModal v-model:open="open" :ui="{ content: 'bg-[#0C1223] border border-white/[0.09] rounded-[20px] p-0 overflow-hidden shadow-2xl shadow-black/60 max-w-[460px]', overlay: 'bg-black/70' }">
    <template #content>
      <div v-if="product" class="flex flex-col font-sans">

        <!-- HEADER -->
        <div class="flex items-start justify-between px-5 py-5 border-b border-white/[0.06]">
          <div>
            <p class="text-[10px] font-semibold tracking-[0.1em] uppercase text-[#00C9FF] mb-1.5">
              Confirmar compra
            </p>
            <h2 class="font-display font-extrabold text-[18px] text-[#E8EDF8] tracking-tight leading-none mb-1">
              Agregar al carrito
            </h2>
            <p class="text-[12px] text-white/35">Elige la cantidad que deseas</p>
          </div>
          <button
            class="w-7 h-7 rounded-[7px] bg-white/5 border border-white/8 flex items-center justify-center text-white/35 hover:bg-white/10 hover:text-white/70 transition-all flex-shrink-0 mt-0.5"
            @click="open = false"
          >
            <UIcon name="i-lucide-x" class="size-3.5" />
          </button>
        </div>

        <!-- BODY -->
        <div class="px-5 py-5 flex flex-col gap-5">

          <!-- Product preview -->
          <div class="flex gap-4 items-center">
            <div class="w-[72px] h-[72px] rounded-[14px] bg-white/[0.04] border border-white/[0.06] flex-shrink-0 overflow-hidden flex items-center justify-center">
              <img
                :src="product.image"
                :alt="product.name"
                class="w-full h-full object-contain p-1.5"
              />
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-display font-bold text-[14px] text-[#E8EDF8] leading-snug mb-1 truncate">
                {{ product.name }}
              </h3>
              <p class="text-[11px] text-white/35 line-clamp-2 leading-relaxed mb-2">
                {{ product.description }}
              </p>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#7B61FF]/12 border border-[#7B61FF]/25 text-[#A78BFA]">
                  {{ product.category }}
                </span>
                <span class="text-[10px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                  {{ product.stock }} disponibles
                </span>
              </div>
            </div>
          </div>

          <div class="h-px bg-white/[0.05]" />

          <!-- Quantity selector -->
          <UForm :schema="schema" :state="state" class="flex flex-col gap-4" @submit="onSubmit">
            <UFormField name="quantity">
              <template #label>
                <span class="text-[11px] font-semibold tracking-[0.08em] uppercase text-white/40">Cantidad</span>
              </template>
              <div class="flex items-center gap-3 mt-2">
                <button
                  type="button"
                  class="w-9 h-9 rounded-[9px] bg-white/5 border border-white/10 flex items-center justify-center text-white/60 text-lg hover:bg-white/10 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  :disabled="state.quantity <= 1"
                  @click="decrement"
                >
                  <UIcon name="i-lucide-minus" class="size-4" />
                </button>

                <UInputNumber
                  v-model="state.quantity"
                  :min="1"
                  :max="product.stock"
                  class="flex-1 text-center [&_input]:bg-white/[0.04] [&_input]:border-white/10 [&_input]:text-[#E8EDF8] [&_input]:font-display [&_input]:font-bold [&_input]:text-center [&_input]:text-lg [&_input]:rounded-[9px] [&_input]:h-9"
                />

                <button
                  type="button"
                  class="w-9 h-9 rounded-[9px] bg-white/5 border border-white/10 flex items-center justify-center text-white/60 text-lg hover:bg-white/10 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  :disabled="state.quantity >= product.stock"
                  @click="increment"
                >
                  <UIcon name="i-lucide-plus" class="size-4" />
                </button>
              </div>
            </UFormField>

            <!-- Price summary -->
            <div class="bg-white/[0.02] border border-white/[0.06] rounded-[14px] p-4 flex flex-col gap-2.5">
              <div class="flex justify-between items-center">
                <span class="text-[12px] text-white/40">Precio unitario</span>
                <span class="text-[12px] text-white/65 font-medium">{{ formatPrice(product.price) }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-[12px] text-white/40">Cantidad</span>
                <span class="text-[12px] text-white/65 font-medium">× {{ state.quantity }}</span>
              </div>
              <div class="h-px bg-white/[0.05]" />
              <div class="flex justify-between items-end">
                <span class="text-[13px] text-white/55 font-medium">Total</span>
                <div class="text-right">
                  <span class="font-display font-extrabold text-[20px] text-white tracking-tight leading-none">
                    <span class="text-[#00C9FF]">$</span>{{ formatPrice(totalPrice).replace('$', '').replace('COP', '').trim() }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex gap-2.5 pt-1">
              <button
                type="button"
                class="flex-1 py-3 rounded-xl bg-white/[0.04] border border-white/[0.09] text-white/50 text-[13px] font-medium hover:bg-white/8 hover:text-white/75 transition-all"
                @click="open = false"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="flex-[2] py-3 rounded-xl bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white text-[13px] font-medium flex items-center justify-center gap-2 hover:opacity-88 active:scale-[0.99] transition-all"
              >
                <UIcon name="i-lucide-shopping-cart" class="size-4" />
                Añadir al carrito
              </button>
            </div>
          </UForm>
        </div>
      </div>
    </template>
  </UModal>
</template>