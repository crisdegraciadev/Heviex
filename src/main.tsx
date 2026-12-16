import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { hideSplash, preloadApp } from './preload'

if (import.meta.env.DEV) void import('./devSeed')

// La app se pinta cuando ya tiene datos, fuentes e iconos; hasta entonces se ve el splash de index.html
void preloadApp().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  requestAnimationFrame(() => requestAnimationFrame(hideSplash))
})
