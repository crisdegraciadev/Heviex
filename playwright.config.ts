import { defineConfig } from '@playwright/test'

// Real-browser tests (installed Chrome: no browser downloads). iPhone 14 viewport.
// - dev: against `npm run dev` (root, with the test data from src/devSeed.ts)
// - pages: against the production build served under /Heviex/, like on GitHub Pages
const DEV = 5199
const PAGES = 5300

// No backend (local mode, with devSeed) even if .env.local exists: process env vars override .env files
const LOCAL = { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' }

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
    { command: `npm run dev -- --port ${DEV} --strictPort --bypass-lock` /* coexists with your npm run dev */, url: `http://localhost:${DEV}`, reuseExistingServer: false, env: LOCAL },
    {
      command: `npm run build && npx vite preview --port ${PAGES} --strictPort`,
      url: `http://localhost:${PAGES}/Heviex/`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: LOCAL,
    },
  ],
})
