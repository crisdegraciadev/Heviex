import { useEffect, useState } from 'react'

const REST_DELAY = 350 // > duración de la animación de navegación

/**
 * Para listas largas que abren detalles:
 * - `saveScroll()` antes de navegar; al volver, la lista recupera su posición.
 * - `limit`: el primer render solo pinta las filas visibles (montar ~900 filas cuesta ~300 ms en móvil
 *   y retrasaría la animación); el resto, tras la animación.
 * ponytail: si las listas crecen mucho más, virtualizar.
 */
export function useRestoredList(key: string, rowHeight: number) {
  const storageKey = `heviex.scroll.${key}`
  const [limit, setLimit] = useState(
    () => Math.ceil((Number(sessionStorage.getItem(storageKey) ?? 0) + innerHeight) / rowHeight) + 5,
  )
  useEffect(() => {
    const t = setTimeout(() => setLimit(Infinity), REST_DELAY)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    const y = sessionStorage.getItem(storageKey)
    if (!y) return
    sessionStorage.removeItem(storageKey)
    window.scrollTo(0, Number(y))
  }, [storageKey])
  return { limit, saveScroll: () => sessionStorage.setItem(storageKey, String(window.scrollY)) }
}
