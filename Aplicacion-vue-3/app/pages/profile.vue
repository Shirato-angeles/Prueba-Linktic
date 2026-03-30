<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useAuthStore } from '../stores/auth'
import { useToast } from '@nuxt/ui/runtime/composables/useToast.js'
import { reactive, watch } from 'vue'

const open = defineModel<boolean>('open', { default: false })

const authStore = useAuthStore()
const toast = useToast()

const schema = z.object({
  full_name: z.string().min(2, 'Nombre requerido'),
  address: z.string().min(5, 'Dirección requerida'),
  city: z.string().min(2, 'Ciudad requerida'),
  postal_code: z.string().min(4, 'Código postal requerido'),
  phone: z.string().min(9, 'Teléfono requerido'),
})

type Schema = z.output<typeof schema>

const state = reactive({
  full_name: '',
  address: '',
  city: '',
  postal_code: '',
  phone: '',
})

watch(() => authStore.user, (user) => {
  if (user) {
    state.full_name   = user.full_name   || ''
    state.address     = user.address     || ''
    state.city        = user.city        || ''
    state.postal_code = user.postal_code || ''
    state.phone       = user.phone       || ''
  }
}, { immediate: true })

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const result = await authStore.updateProfile(event.data)
  if (result.success) {
    toast.add({ title: 'Perfil actualizado', description: 'Tus datos se guardaron correctamente', color: 'success', icon: 'i-lucide-check-circle' })
    open.value = false
  } else {
    toast.add({ title: 'Error', description: result.error || 'No se pudo actualizar el perfil', color: 'error', icon: 'i-lucide-alert-circle' })
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{
      content: 'bg-[#0C1223] border border-white/[0.09] rounded-[22px] p-0 overflow-hidden shadow-2xl shadow-black/70 max-w-[520px] flex flex-col max-h-[90vh]',
      overlay: 'bg-black/72',
    }"
  >
    <template #content>
      <div class="flex flex-col max-h-[90vh] font-sans">

        <!-- HEADER -->
        <div class="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#00C9FF] to-[#7B61FF] flex items-center justify-center flex-shrink-0">
              <UIcon name="i-lucide-user" class="size-5 text-white" />
            </div>
            <div>
              <h2 class="font-display font-extrabold text-[17px] text-[#E8EDF8] tracking-tight leading-none mb-0.5">
                Mi Perfil
              </h2>
              <p class="text-[11px] text-white/35">Información personal y dirección de envío</p>
            </div>
          </div>
          <button
            class="w-7 h-7 rounded-[8px] bg-white/5 border border-white/8 flex items-center justify-center text-white/35 hover:bg-white/10 hover:text-white/60 transition-all"
            @click="open = false"
          >
            <UIcon name="i-lucide-x" class="size-3.5" />
          </button>
        </div>

        <!-- SCROLLABLE BODY -->
        <div class="overflow-y-auto p-5 flex flex-col gap-4">

          <!-- Account info (read-only) -->
          <div class="bg-white/[0.02] border border-white/[0.06] rounded-[16px] overflow-hidden">
            <div class="flex items-center gap-3 px-4 py-3 border-b border-white/[0.05]">
              <div class="w-[30px] h-[30px] rounded-[9px] bg-[#00C9FF]/10 flex items-center justify-center flex-shrink-0">
                <UIcon name="i-lucide-mail" class="size-3.5 text-[#00C9FF]" />
              </div>
              <div>
                <p class="font-display font-bold text-[13px] text-[#E8EDF8] leading-none mb-0.5">Cuenta</p>
                <p class="text-[11px] text-white/30">Tu correo no puede ser modificado</p>
              </div>
            </div>
            <div class="px-4 py-3">
              <div class="flex items-center gap-3 p-3 bg-white/[0.03] rounded-[10px]">
                <UIcon name="i-lucide-mail" class="size-4 text-white/25 flex-shrink-0" />
                <div class="flex-1 min-w-0">
                  <p class="text-[11px] text-white/30 mb-0.5">Correo electrónico</p>
                  <p class="text-[13px] font-medium text-[#E8EDF8] truncate">{{ authStore.user?.email }}</p>
                </div>
                <span class="text-[10px] px-2 py-1 rounded-full bg-white/5 border border-white/8 text-white/25 flex-shrink-0 flex items-center gap-1">
                  <UIcon name="i-lucide-lock" class="size-2.5" /> Fijo
                </span>
              </div>
            </div>
          </div>

          <!-- Shipping form -->
          <div class="bg-white/[0.02] border border-white/[0.06] rounded-[16px] overflow-hidden">
            <div class="flex items-center gap-3 px-4 py-3 border-b border-white/[0.05]">
              <div class="w-[30px] h-[30px] rounded-[9px] bg-[#7B61FF]/10 flex items-center justify-center flex-shrink-0">
                <UIcon name="i-lucide-map-pin" class="size-3.5 text-[#A78BFA]" />
              </div>
              <div>
                <p class="font-display font-bold text-[13px] text-[#E8EDF8] leading-none mb-0.5">Dirección de envío</p>
                <p class="text-[11px] text-white/30">Usada en todas tus compras</p>
              </div>
            </div>

            <div class="px-4 py-4">
              <UForm :schema="schema" :state="state" class="flex flex-col gap-4" @submit="onSubmit">

                <UFormField name="full_name">
                  <template #label>
                    <span class="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/35">Nombre completo</span>
                  </template>
                  <div class="relative mt-1.5">
                    <UIcon name="i-lucide-user" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/25 z-10 pointer-events-none" />
                    <UInput
                      v-model="state.full_name"
                      placeholder="Tu nombre completo"
                      class="[&_input]:bg-white/[0.04] [&_input]:border-white/[0.09] [&_input]:text-[#E8EDF8] [&_input]:pl-10 [&_input]:rounded-[10px] [&_input]:placeholder-white/20 [&_input]:focus:border-[#00C9FF]/40"
                    />
                  </div>
                </UFormField>

                <UFormField name="address">
                  <template #label>
                    <span class="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/35">Dirección</span>
                  </template>
                  <div class="relative mt-1.5">
                    <UIcon name="i-lucide-home" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/25 z-10 pointer-events-none" />
                    <UInput
                      v-model="state.address"
                      placeholder="Calle, número, piso..."
                      class="[&_input]:bg-white/[0.04] [&_input]:border-white/[0.09] [&_input]:text-[#E8EDF8] [&_input]:pl-10 [&_input]:rounded-[10px] [&_input]:placeholder-white/20 [&_input]:focus:border-[#00C9FF]/40"
                    />
                  </div>
                </UFormField>

                <div class="grid grid-cols-2 gap-3">
                  <UFormField name="city">
                    <template #label>
                      <span class="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/35">Ciudad</span>
                    </template>
                    <div class="relative mt-1.5">
                      <UIcon name="i-lucide-building-2" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/25 z-10 pointer-events-none" />
                      <UInput
                        v-model="state.city"
                        placeholder="Tu ciudad"
                        class="[&_input]:bg-white/[0.04] [&_input]:border-white/[0.09] [&_input]:text-[#E8EDF8] [&_input]:pl-10 [&_input]:rounded-[10px] [&_input]:placeholder-white/20 [&_input]:focus:border-[#00C9FF]/40"
                      />
                    </div>
                  </UFormField>

                  <UFormField name="postal_code">
                    <template #label>
                      <span class="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/35">Código postal</span>
                    </template>
                    <div class="relative mt-1.5">
                      <UIcon name="i-lucide-hash" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/25 z-10 pointer-events-none" />
                      <UInput
                        v-model="state.postal_code"
                        placeholder="110111"
                        class="[&_input]:bg-white/[0.04] [&_input]:border-white/[0.09] [&_input]:text-[#E8EDF8] [&_input]:pl-10 [&_input]:rounded-[10px] [&_input]:placeholder-white/20 [&_input]:focus:border-[#00C9FF]/40"
                      />
                    </div>
                  </UFormField>
                </div>

                <UFormField name="phone">
                  <template #label>
                    <span class="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/35">Teléfono</span>
                  </template>
                  <div class="relative mt-1.5">
                    <UIcon name="i-lucide-phone" class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/25 z-10 pointer-events-none" />
                    <UInput
                      v-model="state.phone"
                      type="tel"
                      placeholder="+57 300 000 0000"
                      class="[&_input]:bg-white/[0.04] [&_input]:border-white/[0.09] [&_input]:text-[#E8EDF8] [&_input]:pl-10 [&_input]:rounded-[10px] [&_input]:placeholder-white/20 [&_input]:focus:border-[#00C9FF]/40"
                    />
                  </div>
                </UFormField>

                <!-- FOOTER inside form for submit -->
                <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.05] mt-2">
                  <button
                    type="button"
                    class="px-4 py-2.5 rounded-[11px] bg-white/[0.04] border border-white/[0.09] text-white/50 text-[13px] font-medium hover:bg-white/8 hover:text-white/70 transition-all"
                    @click="open = false"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    class="px-5 py-2.5 rounded-[11px] bg-gradient-to-r from-[#00C9FF] to-[#7B61FF] text-white text-[13px] font-medium flex items-center gap-2 hover:opacity-88 active:scale-[0.99] transition-all disabled:opacity-50"
                    :disabled="authStore.loading"
                  >
                    <UIcon v-if="authStore.loading" name="i-lucide-loader-2" class="size-4 animate-spin" />
                    <UIcon v-else name="i-lucide-save" class="size-4" />
                    Guardar cambios
                  </button>
                </div>

              </UForm>
            </div>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>