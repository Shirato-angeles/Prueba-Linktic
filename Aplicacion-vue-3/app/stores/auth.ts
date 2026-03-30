import { defineStore } from 'pinia'
import { authApi, type UserProfile } from '~/utils/api'

interface AuthState {
  user: UserProfile | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  }),

  actions: {
    // Inicializar desde localStorage al cargar la app
    init() {
      if (import.meta.client) {
        const token = localStorage.getItem('auth_token')
        const userStr = localStorage.getItem('auth_user')
        
        if (token && userStr) {
          try {
            this.token = token
            this.user = JSON.parse(userStr)
            this.isAuthenticated = true
            authApi.setAuthToken(token)
          } catch {
            this.clearAuth()
          }
        }
      }
    },

    async signIn(email: string, password: string) {
      this.loading = true
      this.error = null
      
      try {
        const response = await authApi.login({ email, password })
        
        this.user = response.user
        this.token = response.token
        this.isAuthenticated = true
        
        // Guardar en localStorage
        if (import.meta.client) {
          localStorage.setItem('auth_token', response.token)
          localStorage.setItem('auth_user', JSON.stringify(response.user))
        }
        
        authApi.setAuthToken(response.token)
        
        return { success: true }
      } catch (error: any) {
        const message = error.response?.data?.message || error.message || 'Error al iniciar sesión'
        this.error = message
        return { success: false, error: message }
      } finally {
        this.loading = false
      }
    },

    async signUp(email: string, password: string, profile: { 
      fullName: string
      address: string
      city: string
      postalCode: string
      phone: string 
    }) {
      this.loading = true
      this.error = null
      
      try {
        const response = await authApi.register({
          email,
          password,
          fullName: profile.fullName,
          address: profile.address,
          city: profile.city,
          postalCode: profile.postalCode,
          phone: profile.phone,
        })
        
        this.user = response.user
        this.token = response.token
        this.isAuthenticated = true
        
        // Guardar en localStorage
        if (import.meta.client) {
          localStorage.setItem('auth_token', response.token)
          localStorage.setItem('auth_user', JSON.stringify(response.user))
        }
        
        authApi.setAuthToken(response.token)
        
        return { success: true }
      } catch (error: any) {
        const message = error.response?.data?.message || error.message || 'Error al crear la cuenta'
        this.error = message
        return { success: false, error: message }
      } finally {
        this.loading = false
      }
    },

    async updateProfile(profile: Partial<UserProfile>) {
      this.loading = true
      this.error = null
      
      try {
        const updatedUser = await authApi.updateProfile(profile)
        this.user = updatedUser
        
        // Actualizar en localStorage
        if (import.meta.client) {
          localStorage.setItem('auth_user', JSON.stringify(updatedUser))
        }
        
        return { success: true }
      } catch (error: any) {
        const message = error.response?.data?.message || error.message || 'Error al actualizar el perfil'
        this.error = message
        return { success: false, error: message }
      } finally {
        this.loading = false
      }
    },

    signOut() {
      this.clearAuth()
    },

    clearAuth() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      this.error = null
      
      if (import.meta.client) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
      }
      
      authApi.clearAuthToken()
    },

    async fetchUser() {
  this.loading = true
  try {
    const user = await authApi.getProfile()
    this.user = user
    this.isAuthenticated = true
    return { success: true }
  } catch (error: any) {
    this.clearAuth()
    return { success: false }
  } finally {
    this.loading = false
  }
},
  },
})

// Re-exportar el tipo UserProfile
export type { UserProfile }
