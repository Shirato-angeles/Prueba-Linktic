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
  confirmPassword: z.string(),
  full_name: z.string().min(2, 'Nombre requerido'),
  address: z.string().min(5, 'Dirección requerida'),
  city: z.string().min(2, 'Ciudad requerida'),
  postal_code: z.string().min(4, 'Código postal requerido'),
  phone: z.string().min(9, 'Teléfono requerido'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
})

type Schema = z.output<typeof schema>

const state = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  full_name: '',
  address: '',
  city: '',
  postal_code: '',
  phone: '',
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const result = await authStore.signUp(event.data.email, event.data.password, {
    fullName: event.data.full_name,
    address: event.data.address,
    city: event.data.city,
    postalCode: event.data.postal_code,
    phone: event.data.phone,
  })
  
  if (result.success) {
    toast.add({
      title: 'Cuenta creada',
      description: 'Tu cuenta ha sido creada exitosamente',
      color: 'success',
      icon: 'i-lucide-check-circle',
    })
    router.push('/')
  } else {
    toast.add({
      title: 'Error',
      description: result.error || 'No se pudo crear la cuenta',
      color: 'error',
      icon: 'i-lucide-alert-circle',
    })
  }
}
</script>

<template>
  <div class="min-h-screen bg-default flex items-center justify-center p-4">
    <UCard class="w-full max-w-lg">
      <template #header>
        <div class="text-center">
          <div class="flex justify-center mb-4">
            <div class="p-3 bg-primary/10 rounded-full">
              <UIcon name="i-lucide-user-plus" class="size-8 text-primary" />
            </div>
          </div>
          <h1 class="text-2xl font-bold text-default">Crear Cuenta</h1>
          <p class="text-muted mt-1">Únete a TechStore y disfruta de nuestras ofertas</p>
        </div>
      </template>

      <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField name="full_name" label="Nombre completo" class="md:col-span-2">
            <UInput
              v-model="state.full_name"
              placeholder="Tu nombre completo"
              icon="i-lucide-user"
            />
          </UFormField>

          <UFormField name="email" label="Correo electrónico" class="md:col-span-2">
            <UInput
              v-model="state.email"
              type="email"
              placeholder="tu@email.com"
              icon="i-lucide-mail"
            />
          </UFormField>

          <UFormField name="password" label="Contraseña">
            <UInput
              v-model="state.password"
              type="password"
              placeholder="Min. 6 caracteres"
              icon="i-lucide-lock"
            />
          </UFormField>

          <UFormField name="confirmPassword" label="Confirmar contraseña">
            <UInput
              v-model="state.confirmPassword"
              type="password"
              placeholder="Repite la contraseña"
              icon="i-lucide-lock"
            />
          </UFormField>
        </div>

        <USeparator label="Dirección de envío" />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <UFormField name="address" label="Dirección" class="md:col-span-2">
            <UInput
              v-model="state.address"
              placeholder="Calle, número, piso..."
              icon="i-lucide-map-pin"
            />
          </UFormField>

          <UFormField name="city" label="Ciudad">
            <UInput
              v-model="state.city"
              placeholder="Tu ciudad"
              icon="i-lucide-building-2"
            />
          </UFormField>

          <UFormField name="postal_code" label="Código postal">
            <UInput
              v-model="state.postal_code"
              placeholder="12345"
              icon="i-lucide-hash"
            />
          </UFormField>

          <UFormField name="phone" label="Teléfono" class="md:col-span-2">
            <UInput
              v-model="state.phone"
              type="tel"
              placeholder="+34 600 000 000"
              icon="i-lucide-phone"
            />
          </UFormField>
        </div>

        <UButton
          type="submit"
          block
          size="lg"
          :loading="authStore.loading"
          icon="i-lucide-user-plus"
        >
          Crear Cuenta
        </UButton>
      </UForm>

      <template #footer>
        <div class="text-center text-sm">
          <span class="text-muted">¿Ya tienes cuenta?</span>
          <ULink to="/auth/login" class="ml-1 text-primary font-medium">
            Inicia sesión
          </ULink>
        </div>
      </template>
    </UCard>
  </div>
</template>
