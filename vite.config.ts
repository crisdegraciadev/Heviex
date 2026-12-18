import { copyFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// In production it's published to GitHub Pages: https://crisdegraciadev.github.io/Heviex/ (subpath = repo name).
// In development (`npm run dev`), at the root. Paths to public/ always via import.meta.env.BASE_URL, never a bare "/…".
const PAGES_BASE = '/Heviex/'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PAGES_BASE : '/', // `vite preview` serves the build: same base
  plugins: [
    react(),
    tailwindcss(),
    // GitHub Pages doesn't know the app routes: reloading /Heviex/exercises/x serves 404.html → same app
    { name: 'spa-404', apply: 'build', closeBundle: () => copyFileSync('dist/index.html', 'dist/404.html') },
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2,json}'],
        // Exercise photos: cached when viewed, so it works without signal at the gym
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
        start_url: '.', // relative to the base: opens at /Heviex/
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
