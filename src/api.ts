import { uid } from '@/lib/format'
import type { Exercise, Workout } from '@/types'

// Mock del backend. Misma firma async que tendrá Supabase: al migrar solo cambia este archivo.
const KEY = 'heviex.workouts'
const read = (): Workout[] => JSON.parse(localStorage.getItem(KEY) ?? '[]')

export async function listWorkouts(): Promise<Workout[]> {
  return read().sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function saveWorkout(workout: Workout): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify([workout, ...read().filter((w) => w.id !== workout.id)]))
}

// --- Ejercicios: catálogo (free-exercise-db, estático) + custom del usuario

let catalog: Promise<Exercise[]> | undefined
function loadCatalog(): Promise<Exercise[]> {
  return (catalog ??= fetch('/exercises.json')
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
const readCustom = (): Exercise[] => JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]')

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
  localStorage.setItem(CUSTOM_KEY, JSON.stringify([...readCustom(), exercise]))
  return exercise
}
