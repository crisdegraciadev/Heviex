import { defineConfig } from '@playwright/test'

// Pruebas en navegador real (Chrome instalado: no descarga navegadores). Viewport del iPhone 14.
// - dev: contra `npm run dev` (raíz, con los datos de prueba de src/devSeed.ts)
// - pages: contra el build de producción servido en /Heviex/, como en GitHub Pages
const DEV = 5199
const PAGES = 5300

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    channel: 'chrome',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    locale: 'es-ES',
  },
  projects: [
    { name: 'dev', testIgnore: /pages\.spec/, use: { baseURL: `http://localhost:${DEV}` } },
    { name: 'pages', testMatch: /pages\.spec/, use: { baseURL: `http://localhost:${PAGES}` } },
  ],
  webServer: [
    { command: `npm run dev -- --port ${DEV} --strictPort`, url: `http://localhost:${DEV}`, reuseExistingServer: true },
    {
      command: `npm run build && npx vite preview --port ${PAGES} --strictPort`,
      url: `http://localhost:${PAGES}/Heviex/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
