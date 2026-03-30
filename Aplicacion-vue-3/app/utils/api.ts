import axios, { type AxiosInstance, type AxiosError } from 'axios'

// URL base del backend Spring Boot

const API_BASE_URL = 'http://192.168.20.47:8080/api/v1'

// Header de autenticación requerido por el backend
const API_KEY = 'my-secret-api-key-2026'

// Crear instancia de Axios con configuración base
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
    },
  })

  // Interceptor de respuesta para manejo de errores
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      // Manejo especial para errores 503 (Circuit Breaker activo)
      if (error.response?.status === 503) {
        const circuitBreakerError = new Error(
          'El servicio no está disponible temporalmente. El sistema está protegiéndose de sobrecarga. Por favor, intenta de nuevo en unos segundos.'
        )
        ;(circuitBreakerError as any).isCircuitBreaker = true
        ;(circuitBreakerError as any).status = 503
        return Promise.reject(circuitBreakerError)
      }

      // Manejo de timeout
      if (error.code === 'ECONNABORTED') {
        const timeoutError = new Error(
          'La solicitud tardó demasiado tiempo. Por favor, verifica tu conexión e intenta de nuevo.'
        )
        ;(timeoutError as any).isTimeout = true
        return Promise.reject(timeoutError)
      }

      // Manejo de errores de conexión
      if (!error.response) {
        const connectionError = new Error(
          'No se pudo conectar con el servidor. Verifica que el backend esté activo en http://localhost:8081'
        )
        ;(connectionError as any).isConnectionError = true
        return Promise.reject(connectionError)
      }

      return Promise.reject(error)
    }
  )

  return client
}

export const apiClient = createApiClient()

// Tipos de producto para el modelo de Java
export interface JavaProduct {
  id?: string
  productId: string
  sku?: string
  name: string
  description: string
  price: number
  category: string
  imageUrl?: string
  image?: string
  status?: string
  stock: number
  rating?: number
  reviewsCount?: number
  createdAt?: string
  updatedAt?: string
}

// Tipos de usuario para autenticación
export interface UserProfile {
  id: string
  email: string
  fullName: string
  address: string
  city: string
  postalCode: string
  phone: string
  token?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  fullName: string
  address: string
  city: string
  postalCode: string
  phone: string
}

export interface AuthResponse {
  user: UserProfile
  token: string
}

// Funciones de API para productos
export const productsApi = {
  async getAll(): Promise<JavaProduct[]> {
    const response = await apiClient.get<JavaProduct[]>('/products')
    return response.data
  },

  async getById(productId: string): Promise<JavaProduct> {
    const response = await apiClient.get<JavaProduct>(`/products/${productId}`)
    return response.data
  },

  async create(product: Partial<JavaProduct>): Promise<JavaProduct> {
    const response = await apiClient.post<JavaProduct>('/products', product)
    return response.data
  },

  async update(productId: string, product: Partial<JavaProduct>): Promise<JavaProduct> {
    const response = await apiClient.put<JavaProduct>(`/products/${productId}`, product)
    return response.data
  },

  async delete(productId: string): Promise<void> {
    await apiClient.delete(`/products/${productId}`)
  },
}

// Funciones de API para autenticación
export const authApi = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data)
    return response.data
  },

  async getProfile(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>('/auth/profile')
    return response.data
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const response = await apiClient.put<UserProfile>('/auth/profile', profile)
    return response.data
  },

  setAuthToken(token: string) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
  },

  clearAuthToken() {
    delete apiClient.defaults.headers.common['Authorization']
  },
}

// Funciones de API para checkout
export const checkoutApi = {
  async processPurchase(items: { productId: string; quantity: number }[]): Promise<{ success: boolean; orderId: string }> {
    const response = await apiClient.post<{ success: boolean; orderId: string }>('/checkout', { items })
    return response.data
  },
}
