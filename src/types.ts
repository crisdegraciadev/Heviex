// Forma de free-exercise-db (github.com/yuhonas/free-exercise-db, dominio público)
export type Exercise = {
  id: string
  name: string
  equipment: string | null
  level: string
  category: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  instructions: string[] // en inglés
  images: string[] // rutas relativas: inicio y final del movimiento
  /** creado por el usuario (no viene del catálogo) */
  custom?: true
}

export type WorkoutSet = { id: string; weight: number | null; reps: number | null; done: boolean }

export type WorkoutExercise = { id: string; exerciseId: string; sets: WorkoutSet[] }

export type Workout = {
  id: string
  name: string
  startedAt: string // ISO
  finishedAt?: string // ISO
  exercises: WorkoutExercise[]
}

export type ExerciseNote = {
  id: string
  text: string
  /** ISO, última edición */
  updatedAt: string
}
