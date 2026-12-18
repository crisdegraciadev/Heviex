import { MUSCLES } from '@/features/exercises/labels'
import { normalize } from '@/lib/format'
import type { Exercise } from '@/types'

export type ExerciseFilters = { q: string; muscles: string[]; equipment: string[] }

/** search by name or muscle (in Spanish), ignoring accents */
export const matchesQuery = (e: Exercise, query: string) =>
  normalize(`${e.name} ${e.primaryMuscles.map((m) => MUSCLES[m]).join(' ')}`).includes(normalize(query))

export const matchesFilters = (e: Exercise, f: ExerciseFilters) =>
  (f.muscles.length === 0 || e.primaryMuscles.some((m) => f.muscles.includes(m))) &&
  (f.equipment.length === 0 || (e.equipment !== null && f.equipment.includes(e.equipment))) &&
  matchesQuery(e, f.q)
