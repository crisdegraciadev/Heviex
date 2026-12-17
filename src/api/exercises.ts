import { readJson, writeJson } from '@/api/storage'
import { uid } from '@/lib/format'
import type { Exercise } from '@/types'

// Catálogo (free-exercise-db, estático en /exercises.json) + ejercicios custom del usuario

let catalog: Promise<Exercise[]> | undefined
function loadCatalog(): Promise<Exercise[]> {
  return (catalog ??= fetch(`${import.meta.env.BASE_URL}exercises.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`exercises.json: ${r.status}`)
      return r.json()
    })
    .catch((e) => {
      catalog = undefined // reintentar en la siguiente llamada
      throw e
    }))
}

const CUSTOM_KEY = 'heviex.customExercises'
const readCustom = () => readJson<Exercise[]>(CUSTOM_KEY, [])

export async function listExercises(): Promise<Exercise[]> {
  return [...readCustom(), ...(await loadCatalog())].sort((a, b) => a.name.localeCompare(b.name))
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
  writeJson(CUSTOM_KEY, [...readCustom(), exercise])
  return exercise
}
