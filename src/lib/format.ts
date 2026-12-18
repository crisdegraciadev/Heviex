import type { Workout } from '@/types'

// UUID v4 without crypto.randomUUID, which doesn't exist in an insecure context (http://local-IP from the iPhone)
export const uid = () =>
  '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16),
  )

export function formatDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

export const volume = (w: Workout) =>
  w.exercises.flatMap((e) => e.sets).reduce((acc, s) => acc + (s.done ? (s.weight ?? 0) * (s.reps ?? 0) : 0), 0)

/** "14 dic 2026" */
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

/** decimal comma: 82,5 */
export const formatNumber = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 })

/** lowercase and without accents, for searching */
export const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** "1 serie" · "3 series" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
