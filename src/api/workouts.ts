import { readJson, writeJson } from '@/api/storage'
import type { Workout, WorkoutSet } from '@/types'

// Entrenos terminados (el que está en curso vive en features/workout/activeWorkout.ts)

const KEY = 'heviex.workouts'
const read = () => readJson<Workout[]>(KEY, [])

export async function listWorkouts(): Promise<Workout[]> {
  return read().sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function saveWorkout(workout: Workout): Promise<void> {
  writeJson(KEY, [workout, ...read().filter((w) => w.id !== workout.id)])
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
