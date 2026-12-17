import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { CATALOG } from '@/test/fixtures'

// jsdom no trae estas APIs del navegador (las usan vaul/Radix y la app)
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
})
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollTo ??= () => {} // jsdom no lo implementa (Page hace scroll en su contenedor)
Element.prototype.setPointerCapture ??= () => {}
Element.prototype.releasePointerCapture ??= () => {}
Element.prototype.hasPointerCapture ??= () => false

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  // /exercises.json → mini catálogo
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(CATALOG))))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
