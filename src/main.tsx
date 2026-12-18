import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { hideSplash, preloadApp } from './preload'

// test data only without backend: with Supabase it would be uploaded to the account on sign-in
if (import.meta.env.DEV && !import.meta.env.VITE_SUPABASE_URL) void import('./devSeed')

// The app renders once it has data, fonts and icons; until then the index.html splash is shown
void preloadApp().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  requestAnimationFrame(() => requestAnimationFrame(hideSplash))
})
