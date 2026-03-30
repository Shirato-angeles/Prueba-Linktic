<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false,
})

const authStore = useAuthStore()
const router = useRouter()
const toast = useToast()

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
})

type Schema = z.output<typeof schema>

const state = reactive({
  email: '',
  password: '',
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const result = await authStore.signIn(event.data.email, event.data.password)
  
  if (result.success) {
    toast.add({
      title: 'Bienvenido',
      description: 'Has iniciado sesión correctamente',
      color: 'success',
      icon: 'i-lucide-check-circle',
    })
    router.push('/')
  } else {
    toast.add({
      title: 'Error',
      description: result.error || 'No se pudo iniciar sesión',
      color: 'error',
      icon: 'i-lucide-alert-circle',
    })
  }
}
</script>

<template>
  <div class="min-h-screen bg-default flex items-center justify-center p-4">
    <UCard class="w-full max-w-md">
      <template #header>
        <div class="text-center">
          <div class="flex justify-center mb-4">
            <div class="p-3 bg-primary/10 rounded-full">
              <UIcon name="i-lucide-store" class="size-8 text-primary" />
            </div>
          </div>
          <h1 class="text-2xl font-bold text-default">Iniciar Sesión</h1>
          <p class="text-muted mt-1">Accede a tu cuenta de TechStore</p>
        </div>
      </template>

      <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
        <UFormField name="email" label="Correo electrónico">
          <UInput
            v-model="state.email"
            type="email"
            placeholder="tu@email.com"
            icon="i-lucide-mail"
            size="lg"
          />
        </UFormField>

        <UFormField name="password" label="Contraseña">
          <UInput
            v-model="state.password"
            type="password"
            placeholder="Tu contraseña"
            icon="i-lucide-lock"
            size="lg"
          />
        </UFormField>

        <UButton
          type="submit"
          block
          size="lg"
          :loading="authStore.loading"
          icon="i-lucide-log-in"
        >
          Iniciar Sesión
        </UButton>
      </UForm>

      <template #footer>
        <div class="text-center text-sm">
          <span class="text-muted">¿No tienes cuenta?</span>
          <ULink to="/auth/register" class="ml-1 text-primary font-medium">
            Regístrate aquí
          </ULink>
        </div>
      </template>
    </UCard>
  </div>
</template>
