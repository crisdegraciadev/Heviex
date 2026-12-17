import { copyFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// En producción se publica en GitHub Pages: https://crisdegraciadev.github.io/Heviex/ (subruta = nombre del repo).
// En desarrollo (`npm run dev`), en la raíz. Rutas a public/ siempre con import.meta.env.BASE_URL, nunca "/…" a pelo.
const PAGES_BASE = '/Heviex/'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PAGES_BASE : '/', // `vite preview` sirve el build: misma base
  plugins: [
    react(),
    tailwindcss(),
    // GitHub Pages no conoce las rutas de la app: al recargar /Heviex/ejercicios/x sirve 404.html → misma app
    { name: 'spa-404', apply: 'build', closeBundle: () => copyFileSync('dist/index.html', 'dist/404.html') },
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2,json}'],
        // Fotos de ejercicios: se guardan al verlas, para que funcione sin cobertura en el gimnasio
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-images',
              expiration: { maxEntries: 2000 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      includeAssets: ['icon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Heviex',
        short_name: 'Heviex',
        description: 'Registro de entrenamientos',
        theme_color: '#121215',
        background_color: '#121215',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.', // relativa a la base: abre en /Heviex/
        scope: '.',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  server: { host: true },
}))
