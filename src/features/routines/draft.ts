import { uid } from '@/lib/format'
import type { Routine, Workout } from '@/types'

// Routine being edited: kg/reps as the text typed in the fields ("62,5", "") and converted when saving

export type DraftSet = { id: string; weight: string; reps: string; warmup?: true }
export type DraftExercise = { id: string; exerciseId: string; sets: DraftSet[] }
export type Draft = { name: string; exercises: DraftExercise[] }

const toText = (n: number | null) => (n == null ? '' : String(n).replace('.', ','))

/** "62,5" → 62.5 · "" or invalid → null */
export function parseAmount(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'))
  return text.trim() && Number.isFinite(n) && n >= 0 ? n : null
}

export const toDraft = (r: Routine): Draft => ({
  name: r.name,
  exercises: r.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s, weight: toText(s.weight), reps: toText(s.reps) })) })),
})

export const fromDraft = (d: Draft, base: Pick<Routine, 'id' | 'createdAt'>): Routine => ({
  ...base,
  name: d.name,
  exercises: d.exercises.map((e) => ({
    ...e,
    sets: e.sets.map((s) => ({ ...s, weight: parseAmount(s.weight), reps: parseAmount(s.reps) })),
  })),
})

/** New set: copies the previous one's kg/reps (usually the same), always as a normal set */
export function nextSet(sets: DraftSet[]): DraftSet {
  const { weight = '', reps = '' } = sets.at(-1) ?? {}
  return { id: uid(), weight, reps }
}

/** Label of each set: approach sets "A", normal ones numbered without counting them ("A", "1", "2") */
export function setLabels(sets: { warmup?: true }[]): string[] {
  let n = 0
  return sets.map((s) => (s.warmup ? 'A' : String(++n)))
}

export const newExercise = (exerciseId: string): DraftExercise => ({ id: uid(), exerciseId, sets: [nextSet([])] })

/** New workout from a routine: same exercises with its target sets prefilled and none done yet */
export const workoutFromRoutine = (r: Routine, now = new Date()): Workout => ({
  id: uid(),
  name: r.name,
  routineId: r.id,
  startedAt: now.toISOString(),
  exercises: r.exercises.map((e) => ({
    id: uid(),
    exerciseId: e.exerciseId,
    sets: e.sets.map((s) => ({ id: uid(), weight: s.weight, reps: s.reps, done: false })),
  })),
})
