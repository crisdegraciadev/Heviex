import { readJson, writeJson } from '@/api/storage'
import { db, must } from '@/api/supabase'
import type { Workout, WorkoutSet } from '@/types'

// Finished workouts (the one in progress lives in features/workout/activeWorkout.ts)

export const WORKOUTS_KEY = 'heviex.workouts'
export const readLocalWorkouts = () => readJson<Workout[]>(WORKOUTS_KEY, [])

export async function listWorkouts(): Promise<Workout[]> {
  if (db) return must(await db.from('workouts').select('data').order('started_at', { ascending: false })).map((r) => r.data as Workout)
  return readLocalWorkouts().sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function saveWorkout(workout: Workout): Promise<void> {
  if (db) {
    const row = { id: workout.id, started_at: workout.startedAt, data: workout }
    return void must(await db.from('workouts').upsert(row, { onConflict: 'user_id,id' }))
  }
  writeJson(WORKOUTS_KEY, [workout, ...readLocalWorkouts().filter((w) => w.id !== workout.id)])
}

export type ExerciseHistoryEntry = { workout: Workout; sets: WorkoutSet[] }

/** Sets of an exercise in each workout, newest first
 * ponytail: filters all workouts on the client; with hundreds, filter in the DB (data->exercises @> …) */
export async function listExerciseHistory(exerciseId: string): Promise<ExerciseHistoryEntry[]> {
  return (await listWorkouts()).flatMap((workout) => {
    // an exercise can appear several times in the same workout: its sets are merged
    const sets = workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets)
    return sets.length ? [{ workout, sets }] : []
  })
}
