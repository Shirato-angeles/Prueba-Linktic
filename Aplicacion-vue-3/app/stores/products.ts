import { defineStore } from 'pinia'
import { productsApi, type JavaProduct } from '~/utils/api'

// Interfaz del producto adaptada al frontend
export interface Product {
  productId: string // Cambiado de 'id' a 'productId' para coincidir con Java
  sku: string
  name: string
  description: string
  price: number
  category: string
  image: string
  status: string
  stock: number
  rating: number
  reviewsCount: number
}

interface ProductsState {
  products: Product[]
  loading: boolean
  error: string | null
  isCircuitBreakerActive: boolean
  categories: string[]
  searchQuery: string
  selectedCategory: string
  priceRange: { min: number; max: number }
  currentPage: number
  itemsPerPage: number
}

// En stores/products.ts o el archivo donde esté el mapeador
const mapJavaProductToFrontend = (javaProduct: JavaProduct): Product => ({
  // Intentamos sacar 'id' (de Java) y si no, 'productId'
  productId: javaProduct.id || javaProduct.productId, 
  sku: javaProduct.sku || '',
  name: javaProduct.name,
  description: javaProduct.description || '',
  price: javaProduct.price,
  category: javaProduct.category || 'Motos',
  // Usamos imageUrl que es lo que enviamos en el PowerShell
  image: javaProduct.imageUrl || 'https://images.unsplash.com/photo-1558981403-c5f91cbba527?q=80&w=500',
  status: javaProduct.status || 'Disponible',
  stock: javaProduct.stock ?? 10,
  rating: javaProduct.rating ?? 4.5,
  reviewsCount: javaProduct.reviewsCount ?? 0,
})

export const useProductsStore = defineStore('products', {
  state: (): ProductsState => ({
    products: [],
    loading: false,
    error: null,
    isCircuitBreakerActive: false,
    categories: ['Todos', 'Motos', 'Laptops', 'Smartphones', 'Accesorios', 'Electrónica', 'Ropa', 'Hogar', 'Deportes'],
    searchQuery: '',
    selectedCategory: 'Todos',
    priceRange: { min: 0, max: 30000000 },
    currentPage: 1,
    itemsPerPage: 6,
  }),

  getters: {
    filteredProducts(state): Product[] {
      if (!state.products) return []

      return state.products.filter((product) => {
        const matchesSearch =
          product.name?.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
          product.description?.toLowerCase().includes(state.searchQuery.toLowerCase())
        const matchesCategory =
          state.selectedCategory === 'Todos' || product.category === state.selectedCategory
        const matchesPrice =
          product.price >= state.priceRange.min && product.price <= state.priceRange.max
        return matchesSearch && matchesCategory && matchesPrice
      })
    },

    paginatedProducts(): Product[] {
      const filtered = this.filteredProducts
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return filtered.slice(start, end)
    },

    totalPages(): number {
      return Math.ceil(this.filteredProducts.length / this.itemsPerPage) || 1
    },

    // Getter para obtener las categorías únicas de los productos
    availableCategories(state): string[] {
      const productCategories = [...new Set(state.products.map((p) => p.category))]
      return ['Todos', ...productCategories.filter((c) => c !== 'Todos')]
    },
  },

  actions: {
    async fetchProducts() {
      this.loading = true
      this.error = null
      this.isCircuitBreakerActive = false

      try {
        const javaProducts = await productsApi.getAll()

        // Mapear productos de Java al formato del frontend
        this.products = javaProducts.map(mapJavaProductToFrontend)

        // Actualizar categorías disponibles
        const uniqueCategories = [...new Set(this.products.map((p) => p.category))]
        this.categories = ['Todos', ...uniqueCategories]
      } catch (err: any) {
        console.error('[fetchProducts] Error:', err)

        // Detectar si es error de Circuit Breaker (503)
        if (err.isCircuitBreaker) {
          this.isCircuitBreakerActive = true
          this.error =
            'El servicio está temporalmente no disponible. El sistema se está protegiendo de sobrecarga. Intenta de nuevo en unos segundos.'
        } else if (err.isConnectionError) {
          this.error =
            'No se pudo conectar con el servidor de productos. Verifica que el microservicio esté activo en http://localhost:8080'
        } else if (err.isTimeout) {
          this.error = 'La solicitud tardó demasiado. Verifica tu conexión e intenta de nuevo.'
        } else {
          this.error = err.message || 'Error al cargar los productos'
        }

        this.products = []
      } finally {
        this.loading = false
      }
    },

    async getProductById(productId: string): Promise<Product | null> {
      try {
        const javaProduct = await productsApi.getById(productId)
        return mapJavaProductToFrontend(javaProduct)
      } catch (err: any) {
        console.error('[getProductById] Error:', err)
        return null
      }
    },

    setSearchQuery(query: string) {
      this.searchQuery = query
      this.currentPage = 1
    },

    setCategory(category: string) {
      this.selectedCategory = category
      this.currentPage = 1
    },

    setPriceRange(min: number, max: number) {
      this.priceRange = { min, max }
      this.currentPage = 1
    },

    setPage(page: number) {
      this.currentPage = page
    },

    clearError() {
      this.error = null
      this.isCircuitBreakerActive = false
    },

    // Reintentar después de error de Circuit Breaker
    async retryAfterCircuitBreaker() {
      this.clearError()
      await this.fetchProducts()
    },
  },
})
