export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  future: {
    compatibilityVersion: 4,
  },
  runtimeConfig: {
    public: {
      // URL base del backend Spring Boot
      apiBaseUrl: process.env.API_BASE_URL || 'http://192.168.20.47/api/v1/api/v1',
      apiKey: process.env.API_KEY || 'my-secret-api-key-2026',
    },
  },
})
