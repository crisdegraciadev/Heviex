import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

// Navegación con animación (View Transitions nativas; sin soporte o con "reducir movimiento", navega sin más).
// La dirección va en <html data-nav> y el CSS de index.css decide la animación.
type Direction = 'forward' | 'back' | 'tab'

let done: (() => void) | null = null

function withTransition(direction: Direction, go: () => void) {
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

/** Navegar siempre con esto: push (abrir detalle), back (volver), tab (cambiar de pestaña) */
export function useAppNavigate() {
  const navigate = useNavigate()
  const { key } = useLocation()
  return {
    push: (to: string) => withTransition('forward', () => navigate(to)),
    /** vuelve a la entrada anterior (conserva su estado); si se entró directo, va a `fallback` */
    back: (fallback: string) => withTransition('back', () => (key !== 'default' ? navigate(-1) : navigate(fallback))),
    tab: (to: string) => withTransition('tab', () => navigate(to)),
  }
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
