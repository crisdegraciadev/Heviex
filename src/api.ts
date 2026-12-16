import { uid } from '@/lib/format'
import type { Exercise, ExerciseNote, Workout, WorkoutSet } from '@/types'

// Mock del backend. Misma firma async que tendrá Supabase: al migrar solo cambia este archivo.
const KEY = 'heviex.workouts'
const read = (): Workout[] => JSON.parse(localStorage.getItem(KEY) ?? '[]')

export async function listWorkouts(): Promise<Workout[]> {
  return read().sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function saveWorkout(workout: Workout): Promise<void> {
  localStorage.setItem(KEY, JSON.stringify([workout, ...read().filter((w) => w.id !== workout.id)]))
}

export type ExerciseHistoryEntry = { workout: Workout; sets: WorkoutSet[] }

/** Series de un ejercicio en cada entrenamiento, el más reciente primero */
export async function listExerciseHistory(exerciseId: string): Promise<ExerciseHistoryEntry[]> {
  return (await listWorkouts()).flatMap((workout) => {
    // un ejercicio puede aparecer varias veces en el mismo entreno: se juntan sus series
    const sets = workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets)
    return sets.length ? [{ workout, sets }] : []
  })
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

// --- Notas personales por ejercicio (lista de notas, la más reciente primero)

const NOTES_KEY = 'heviex.exerciseNotes'

function readNotes(): Record<string, ExerciseNote[]> {
  const raw = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}')
  // Formato antiguo: una sola nota de texto por ejercicio
  for (const k in raw) if (typeof raw[k] === 'string') raw[k] = [{ id: uid(), text: raw[k], updatedAt: new Date().toISOString() }]
  return raw
}
const writeNotes = (notes: Record<string, ExerciseNote[]>) => localStorage.setItem(NOTES_KEY, JSON.stringify(notes))

export async function listExerciseNotes(exerciseId: string): Promise<ExerciseNote[]> {
  return readNotes()[exerciseId] ?? []
}

/** Crea la nota si su id no existe; si existe, la sustituye */
export async function saveExerciseNote(exerciseId: string, note: ExerciseNote): Promise<void> {
  const notes = readNotes()
  const list = notes[exerciseId] ?? []
  const i = list.findIndex((n) => n.id === note.id)
  if (i >= 0) list[i] = note
  else list.unshift(note)
  notes[exerciseId] = list
  writeNotes(notes)
}

export async function deleteExerciseNote(exerciseId: string, noteId: string): Promise<void> {
  const notes = readNotes()
  notes[exerciseId] = (notes[exerciseId] ?? []).filter((n) => n.id !== noteId)
  if (!notes[exerciseId].length) delete notes[exerciseId]
  writeNotes(notes)
}
