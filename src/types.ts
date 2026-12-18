// Shape of free-exercise-db (github.com/yuhonas/free-exercise-db, public domain)
export type Exercise = {
  id: string
  name: string
  equipment: string | null
  level: string
  category: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  instructions: string[] // in English
  images: string[] // relative paths: start and end of the movement
  /** created by the user (not from the catalog) */
  custom?: true
}

export type WorkoutSet = { id: string; weight: number | null; reps: number | null; done: boolean }

export type WorkoutExercise = { id: string; exerciseId: string; sets: WorkoutSet[] }

export type Workout = {
  id: string
  name: string
  startedAt: string // ISO
  finishedAt?: string // ISO
  routineId?: string // routine it was started from (progress chart)
  exercises: WorkoutExercise[]
}

export type ExerciseNote = {
  id: string
  text: string
  /** ISO, last edit */
  updatedAt: string
}

/** Routine: a template of exercises with target sets (kg/reps optional) */
/** warmup: approach set ("aproximación"), shown as A and not counted in the numbering */
export type RoutineSet = { id: string; weight: number | null; reps: number | null; warmup?: true }

export type RoutineExercise = { id: string; exerciseId: string; sets: RoutineSet[] }

export type Routine = {
  id: string
  name: string
  createdAt: string // ISO
  exercises: RoutineExercise[]
}
