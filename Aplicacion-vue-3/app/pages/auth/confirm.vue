<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

onMounted(() => {
  // Inicializar el store y verificar si hay sesión guardada
  //authStore.init()
  
  if (authStore.isAuthenticated) {
    router.push('/')
  } else {
    router.push('/auth/login')
  }
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-muted">
    <div class="text-center">
      <UIcon name="i-lucide-loader-2" class="size-12 animate-spin text-primary" />
      <p class="mt-4 text-muted">Verificando sesión...</p>
    </div>
  </div>
</template>
