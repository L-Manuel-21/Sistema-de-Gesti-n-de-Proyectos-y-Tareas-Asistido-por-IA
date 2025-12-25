import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// ✅ Configuración completa con proxy al backend
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
