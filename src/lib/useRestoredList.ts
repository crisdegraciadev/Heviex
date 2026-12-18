import { useEffect, useState } from 'react'
import { pageScroller } from '@/components/Page'

const REST_DELAY = 350 // > navigation animation duration

/**
 * For long lists that open details:
 * - `saveScroll()` before navigating; on return, the list restores its position.
 * - `limit`: the first render only paints visible rows (mounting ~900 rows takes ~300 ms on mobile
 *   and would delay the animation); the rest, after the animation.
 * ponytail: if lists grow much larger, virtualize.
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
    pageScroller()?.scrollTo(0, Number(y))
  }, [storageKey])
  return { limit, saveScroll: () => sessionStorage.setItem(storageKey, String(pageScroller()?.scrollTop ?? 0)) }
}
