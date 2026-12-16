import { useEffect } from 'react'
import { useLocation } from 'react-router'

// Animaciones de navegación con View Transitions (nativo; sin soporte o con "reducir movimiento", navega sin más).
// La dirección va en <html data-nav> y el CSS de index.css decide la animación.
type Direction = 'forward' | 'back' | 'tab'

let done: (() => void) | null = null

export function navigateWithTransition(direction: Direction, go: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go()
  document.documentElement.dataset.nav = direction
  document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        done = resolve
        setTimeout(resolve, 400) // por si la ruta no llega a cambiar
        go()
      }),
  )
}

// Va tras <Routes>: su efecto corre después de los de la página nueva (scroll incluido),
// así la "foto" final de la transición ya está en su sitio
export function NavTransitionDone() {
  const { key } = useLocation()
  useEffect(() => {
    done?.()
    done = null
  }, [key])
  return null
}
