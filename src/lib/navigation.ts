import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

// Animated navigation (native View Transitions; without support or with "reduce motion", it just navigates).
// The direction goes in <html data-nav> and the index.css CSS picks the animation.
type Direction = 'forward' | 'back' | 'tab'

let done: (() => void) | null = null

function withTransition(direction: Direction, go: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go()
  document.documentElement.dataset.nav = direction
  document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        done = resolve
        setTimeout(resolve, 400) // in case the route never changes
        go()
      }),
  )
}

/** Always navigate with this: push (open detail), back (go back), tab (switch tab) */
export function useAppNavigate() {
  const navigate = useNavigate()
  const { key } = useLocation()
  return {
    push: (to: string) => withTransition('forward', () => navigate(to)),
    /** goes back to the previous entry (keeps its state); if entered directly, goes to `fallback` */
    back: (fallback: string) => withTransition('back', () => (key !== 'default' ? navigate(-1) : navigate(fallback))),
    tab: (to: string) => withTransition('tab', () => navigate(to)),
  }
}

// Goes after <Routes>: its effect runs after the new page's effects (scroll included),
// so the final "snapshot" of the transition is already in place
export function NavTransitionDone() {
  const { key } = useLocation()
  useEffect(() => {
    done?.()
    done = null
  }, [key])
  return null
}
