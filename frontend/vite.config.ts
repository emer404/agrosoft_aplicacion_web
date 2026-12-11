import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const proxyAgroVision = {
  '/agrovision': {
    target: 'https://agrovision.sbs',
    changeOrigin: true,
    // Sin este rewrite, Vite enviaria /agrovision/api/public/v1/catalog
    // tal cual y AgroVision responderia HTML (no JSON).
    rewrite: (ruta: string) => ruta.replace(/^\/agrovision/, ''),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Puerto compartido por el equipo (el backend acepta CORS de 5173 a 5175).
    port: 5173,
    // Fuente externa AgroVision (solo desarrollo): el cliente pide
    // /agrovision/api/public/v1/* y Vite lo reenvia a agrovision.sbs.
    // En produccion se usa VITE_AGROVISION_URL (ver src/api/agrovision).
    proxy: proxyAgroVision,
  },
  preview: {
    proxy: proxyAgroVision,
  },
})
