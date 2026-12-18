import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { CATALOG } from '@/test/fixtures'

// jsdom lacks these browser APIs (used by vaul/Radix and the app)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
})
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollTo ??= () => {} // jsdom doesn't implement it (Page scrolls its container)
Element.prototype.setPointerCapture ??= () => {}
Element.prototype.releasePointerCapture ??= () => {}
Element.prototype.hasPointerCapture ??= () => false

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  // /exercises.json → mini catalog
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(CATALOG))))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
