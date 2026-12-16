import type { Exercise, Workout, WorkoutSet } from '@/types'

// Mini catálogo para tests (misma forma que public/exercises.json)
const base = { level: 'beginner', category: 'strength', instructions: [], images: [] as string[] }
export const CATALOG: Exercise[] = [
  { ...base, id: 'Barbell_Squat', name: 'Barbell Squat', equipment: 'barbell', primaryMuscles: ['quadriceps'], secondaryMuscles: ['glutes', 'hamstrings'], instructions: ['Baja.', 'Sube.'], images: ['Barbell_Squat/0.jpg', 'Barbell_Squat/1.jpg'] },
  { ...base, id: 'Bench_Press', name: 'Bench Press', equipment: 'barbell', primaryMuscles: ['chest'], secondaryMuscles: ['triceps'] },
  { ...base, id: 'Crunch', name: 'Crunch', equipment: 'body only', primaryMuscles: ['abdominals'], secondaryMuscles: [] },
  { ...base, id: 'Dumbbell_Curl', name: 'Dumbbell Curl', equipment: 'dumbbell', primaryMuscles: ['biceps'], secondaryMuscles: [] },
]

let n = 0
export const set = (weight: number | null, reps: number | null, done = true): WorkoutSet => ({ id: `s${++n}`, weight, reps, done })

export const workout = (id: string, startedAt: string, exercises: [string, WorkoutSet[]][], name = 'Entreno'): Workout => ({
  id,
  name,
  startedAt,
  finishedAt: startedAt,
  exercises: exercises.map(([exerciseId, sets], i) => ({ id: `${id}-${i}`, exerciseId, sets })),
})
