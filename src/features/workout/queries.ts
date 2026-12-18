import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveWorkout } from '@/api/workouts'
import type { Workout } from '@/types'

export const workoutKeys = { all: ['workouts'] as const }

/** Saves a finished workout and refreshes what depends on it (workout list, exercise history) */
export function useSaveWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (workout: Workout) => saveWorkout(workout),
    onSuccess: () =>
      Promise.all([qc.invalidateQueries({ queryKey: workoutKeys.all }), qc.invalidateQueries({ queryKey: ['history'] })]),
  })
}
