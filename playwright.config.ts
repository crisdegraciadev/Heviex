import { defineConfig } from '@playwright/test'

// Pruebas en navegador real (Chrome instalado: no descarga navegadores) contra el servidor de desarrollo,
// que carga los datos de prueba de src/devSeed.ts. Viewport del iPhone 14.
const PORT = 5199

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'chrome',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    locale: 'es-ES',
  },
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
  },
})
