// Solo desarrollo (main.tsx lo importa bajo import.meta.env.DEV): entrenos ficticios para ver el Historial.
// Ids fijos "demo-*": saveWorkout los sustituye, así que recargar no duplica nada.
import { saveWorkout } from '@/api/workouts'
import { uid } from '@/lib/format'
import type { WorkoutSet } from '@/types'

const set = (weight: number | null, reps: number): WorkoutSet => ({ id: uid(), weight, reps, done: true })
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

const DEMO = [
  { id: 'demo-1', name: 'Core', days: 2, sets: [set(null, 20), set(null, 18), set(5, 12), set(5, 10)] },
  { id: 'demo-2', name: 'Full body', days: 6, sets: [set(null, 18), set(null, 15), set(null, 15)] },
  { id: 'demo-3', name: 'Core', days: 13, sets: [set(null, 15), set(null, 12), set(null, 10)] },
]

for (const w of DEMO)
  void saveWorkout({
    id: w.id,
    name: w.name,
    startedAt: daysAgo(w.days),
    finishedAt: daysAgo(w.days),
    exercises: [{ id: `${w.id}-e`, exerciseId: '3_4_Sit-Up', sets: w.sets }],
  })
