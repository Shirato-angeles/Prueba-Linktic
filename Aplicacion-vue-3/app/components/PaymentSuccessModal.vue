<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{
  totalAmount: number
  itemCount: number
}>()

const open = defineModel<boolean>('open', { default: false })
const authStore = useAuthStore()

const currentStep = ref(0)
const isComplete = ref(false)

const steps = [
  { icon: 'i-lucide-check-circle', label: 'Pago confirmado', duration: 1500 },
  { icon: 'i-lucide-package', label: 'Empacando producto', duration: 2500 },
  { icon: 'i-lucide-truck', label: 'Enviando a tu dirección', duration: 2000 },
  { icon: 'i-lucide-home', label: 'En camino', duration: 1500 },
]

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'COP' }).format(price)
}

const startAnimation = () => {
  currentStep.value = 0
  isComplete.value = false
  
  let delay = 0
  steps.forEach((step, index) => {
    setTimeout(() => {
      currentStep.value = index + 1
    }, delay)
    delay += step.duration
  })
  
  setTimeout(() => {
    isComplete.value = true
  }, delay)
}

watch(open, (newVal) => {
  if (newVal) {
    startAnimation()
  } else {
    currentStep.value = 0
    isComplete.value = false
  }
})

const closeModal = () => {
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :close-button="false"
    :overlay="{ class: 'bg-black/70' }"
  >
    <template #content>
      <div class="p-8 text-center">
        <!-- Animación de pasos -->
        <div class="relative mb-8">
          <!-- Círculo de progreso animado -->
          <div class="relative w-32 h-32 mx-auto">
            <svg class="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="currentColor"
                stroke-width="8"
                class="text-muted/20"
              />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="currentColor"
                stroke-width="8"
                stroke-linecap="round"
                class="text-primary transition-all duration-500"
                :stroke-dasharray="339.292"
                :stroke-dashoffset="339.292 - (339.292 * currentStep) / steps.length"
              />
            </svg>
            
            <!-- Icono central animado -->
            <div class="absolute inset-0 flex items-center justify-center">
              <Transition name="bounce" mode="out-in">
                <div v-if="isComplete" class="p-4 bg-green-500/10 rounded-full">
                  <UIcon name="i-lucide-party-popper" class="size-12 text-green-500 animate-bounce" />
                </div>
                <div v-else-if="currentStep > 0" :key="currentStep" class="p-4 bg-primary/10 rounded-full">
                  <UIcon 
                    :name="steps[currentStep - 1].icon" 
                    class="size-12 text-primary"
                    :class="{ 
                      'animate-pulse': currentStep === 1,
                      'animate-package': currentStep === 2,
                      'animate-truck': currentStep === 3,
                      'animate-bounce': currentStep === 4
                    }"
                  />
                </div>
                <div v-else class="p-4 bg-muted/20 rounded-full">
                  <UIcon name="i-lucide-loader-2" class="size-12 text-muted animate-spin" />
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <!-- Estado actual -->
        <Transition name="fade" mode="out-in">
          <div v-if="isComplete" class="space-y-4">
            <h2 class="text-2xl font-bold text-green-500">¡Pedido Completado!</h2>
            <p class="text-muted">Tu pedido está en camino</p>
            
            <!-- Detalles del envío -->
            <div class="bg-muted/30 rounded-xl p-4 mt-6 text-left">
              <div class="flex items-start gap-3">
                <UIcon name="i-lucide-map-pin" class="size-5 text-primary mt-0.5" />
                <div>
                  <p class="text-sm text-muted">Dirección de envío</p>
                  <p class="font-medium text-default">
                    {{ authStore.user?.address || 'Calle Principal 123' }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ authStore.user?.city || 'Madrid' }}, {{ authStore.user?.postal_code || '28001' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Resumen -->
            <div class="flex justify-between items-center p-4 bg-primary/5 rounded-xl mt-4">
              <div>
                <p class="text-sm text-muted">{{ itemCount }} artículo(s)</p>
                <p class="text-lg font-bold text-default">{{ formatPrice(totalAmount) }}</p>
              </div>
              <UBadge color="success" size="lg">
                <UIcon name="i-lucide-check" class="size-4 mr-1" />
                Pagado
              </UBadge>
            </div>

            <!-- Animación del camión -->
            <div class="relative h-16 mt-6 overflow-hidden bg-muted/20 rounded-xl">
              <div class="absolute bottom-2 animate-drive">
                <div class="flex items-end gap-1">
                  <UIcon name="i-lucide-truck" class="size-10 text-primary" />
                  <div class="flex gap-0.5 mb-1">
                    <span class="w-1 h-1 bg-muted rounded-full animate-smoke-1"></span>
                    <span class="w-1 h-1 bg-muted rounded-full animate-smoke-2"></span>
                    <span class="w-1 h-1 bg-muted rounded-full animate-smoke-3"></span>
                  </div>
                </div>
              </div>
              <!-- Línea de carretera -->
              <div class="absolute bottom-0 left-0 right-0 h-1 bg-muted/50"></div>
              <div class="absolute bottom-0 left-0 right-0 flex gap-4 animate-road">
                <span v-for="i in 20" :key="i" class="w-8 h-0.5 bg-muted/30"></span>
              </div>
            </div>

            <UButton
              block
              size="lg"
              class="mt-6"
              icon="i-lucide-home"
              @click="closeModal"
            >
              Volver a la tienda
            </UButton>
          </div>
          
          <div v-else class="space-y-4">
            <h2 class="text-2xl font-bold text-default">Procesando tu pedido</h2>
            <p class="text-lg text-primary font-medium">
              {{ currentStep > 0 ? steps[currentStep - 1].label : 'Iniciando...' }}
            </p>
            
            <!-- Pasos -->
            <div class="flex justify-center gap-2 mt-6">
              <div 
                v-for="(step, index) in steps" 
                :key="index"
                class="w-2 h-2 rounded-full transition-all duration-300"
                :class="index < currentStep ? 'bg-primary scale-125' : 'bg-muted/30'"
              />
            </div>
          </div>
        </Transition>
      </div>
    </template>
  </UModal>
</template>

<style scoped>
.bounce-enter-active {
  animation: bounce-in 0.4s;
}
.bounce-leave-active {
  animation: bounce-in 0.2s reverse;
}

@keyframes bounce-in {
  0% { transform: scale(0); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes package-shake {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

.animate-package {
  animation: package-shake 0.5s ease-in-out infinite;
}

@keyframes truck-move {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(3px); }
}

.animate-truck {
  animation: truck-move 0.3s ease-in-out infinite;
}

@keyframes drive {
  0% { left: -60px; }
  100% { left: calc(100% + 60px); }
}

.animate-drive {
  animation: drive 4s linear infinite;
}

@keyframes road {
  0% { transform: translateX(0); }
  100% { transform: translateX(-48px); }
}

.animate-road {
  animation: road 0.5s linear infinite;
}

@keyframes smoke {
  0% { opacity: 0.5; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-10px) scale(0.5); }
}

.animate-smoke-1 { animation: smoke 0.8s ease-out infinite; }
.animate-smoke-2 { animation: smoke 0.8s ease-out infinite 0.2s; }
.animate-smoke-3 { animation: smoke 0.8s ease-out infinite 0.4s; }
</style>
