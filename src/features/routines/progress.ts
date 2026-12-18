import { volume } from '@/lib/format'
import type { Workout } from '@/types'

// Progress of a routine across the workouts started from it (RoutineProgress chart)

export type Metric = 'volume' | 'reps' | 'duration'
export type Range = 'quarter' | 'year' | 'all'
export type ProgressPoint = { date: string; value: number }

export const METRICS: { value: Metric; label: string; unit: string }[] = [
  { value: 'volume', label: 'Volumen', unit: 'kg' },
  { value: 'reps', label: 'Repeticiones', unit: 'reps' },
  { value: 'duration', label: 'Duración', unit: 'min' },
]
export const RANGES: { value: Range; label: string }[] = [
  { value: 'quarter', label: '3 meses' },
  { value: 'year', label: '1 año' },
  { value: 'all', label: 'Siempre' },
]

const MONTHS: Record<Range, number | null> = { quarter: 3, year: 12, all: null }

const measure: Record<Metric, (w: Workout) => number> = {
  volume,
  reps: (w) => w.exercises.flatMap((e) => e.sets).reduce((n, s) => n + (s.done ? (s.reps ?? 0) : 0), 0),
  duration: (w) => Math.round((Date.parse(w.finishedAt!) - Date.parse(w.startedAt)) / 60_000),
}

/** One point per finished workout of the routine inside the range, oldest first */
export function routineProgress(workouts: Workout[], routineId: string, metric: Metric, range: Range, now = new Date()): ProgressPoint[] {
  const months = MONTHS[range]
  const from = months == null ? -Infinity : new Date(now.getFullYear(), now.getMonth() - months, now.getDate()).getTime()
  return workouts
    .filter((w) => w.routineId === routineId && w.finishedAt && Date.parse(w.startedAt) >= from)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .map((w) => ({ date: w.startedAt, value: measure[metric](w) }))
}
