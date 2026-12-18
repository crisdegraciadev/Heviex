import { readJson, writeJson } from '@/api/storage'
import { db, must } from '@/api/supabase'
import { uid } from '@/lib/format'
import type { Exercise } from '@/types'

// Catalog (free-exercise-db, static in /exercises.json) + the user's custom exercises

let catalog: Promise<Exercise[]> | undefined
function loadCatalog(): Promise<Exercise[]> {
  return (catalog ??= fetch(`${import.meta.env.BASE_URL}exercises.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`exercises.json: ${r.status}`)
      return r.json()
    })
    .catch((e) => {
      catalog = undefined // retry on the next call
      throw e
    }))
}

export const CUSTOM_KEY = 'heviex.customExercises'
const readCustom = () => readJson<Exercise[]>(CUSTOM_KEY, [])

async function listCustom(): Promise<Exercise[]> {
  if (!db) return readCustom()
  return must(await db.from('custom_exercises').select('data')).map((r) => r.data as Exercise)
}

export async function listExercises(): Promise<Exercise[]> {
  // ponytail: offline, custom ones don't load and only the catalog shows; offline cache when offline mode is built
  const [custom, catalog] = await Promise.all([listCustom().catch(() => []), loadCatalog()])
  return [...custom, ...catalog].sort((a, b) => a.name.localeCompare(b.name))
}

export type NewExercise = { name: string; muscle: string; equipment: string | null }

export async function createExercise({ name, muscle, equipment }: NewExercise): Promise<Exercise> {
  const clean = name.trim().slice(0, 80)
  if (!clean) throw new Error('El nombre es obligatorio')
  const exercise: Exercise = {
    id: uid(),
    name: clean,
    equipment,
    level: '',
    category: 'strength',
    primaryMuscles: [muscle],
    secondaryMuscles: [],
    instructions: [],
    images: [],
    custom: true,
  }
  if (db) must(await db.from('custom_exercises').insert({ id: exercise.id, data: exercise }))
  else writeJson(CUSTOM_KEY, [...readCustom(), exercise])
  return exercise
}
