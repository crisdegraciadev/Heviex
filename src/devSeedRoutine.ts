// Development only, on demand: open the app with ?seed=<routine name> (e.g. ?seed=Push%201) to add 12 fictional
// finished workouts of that routine over the last 6 months, so its progress chart has something to show.
// Works with or without Supabase (with it, they are saved to this device's account). Fixed "seed-<routine>-<n>" ids:
// running it again replaces them, it never duplicates.
import { listRoutines } from '@/api/routines'
import { saveWorkout } from '@/api/workouts'
import { uid } from '@/lib/format'

const N = 12

export async function seedRoutineHistory(name: string) {
  const routine = (await listRoutines()).find((r) => r.name.trim().toLowerCase() === name.trim().toLowerCase())
  if (!routine) return console.warn(`[seed] no routine named "${name}"`)
  for (let i = 0; i < N; i++) {
    const progress = i / (N - 1) // 0 → 1: weights from 85 % to 100 % of the routine's, one rep less at first
    const start = Date.now() - (180 - i * 15 - (i % 3)) * 86_400_000
    const round = (kg: number) => Math.round((kg * (0.85 + 0.15 * progress)) / 2.5) * 2.5
    await saveWorkout({
      id: `seed-${routine.id}-${i}`,
      name: routine.name,
      routineId: routine.id,
      startedAt: new Date(start).toISOString(),
      finishedAt: new Date(start + (44 + ((i * 7) % 15)) * 60_000).toISOString(),
      exercises: routine.exercises.map((e) => ({
        id: uid(),
        exerciseId: e.exerciseId,
        sets: e.sets.map((s) => ({
          id: uid(),
          weight: s.weight == null ? null : round(s.weight),
          reps: s.reps == null ? 10 : Math.max(1, s.reps - (progress < 0.5 ? 1 : 0)),
          done: true,
        })),
      })),
    })
  }
  console.info(`[seed] ${N} workouts for "${routine.name}"`)
}
