import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Puerto compartido por el equipo (el backend acepta CORS de 5173 a 5175).
    port: 5173,
  },
})
