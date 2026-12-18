import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listWorkouts, saveWorkout } from '@/api/workouts'
import { keys } from '@/lib/queryKeys'
import type { Workout } from '@/types'

export const useWorkouts = () => useQuery({ queryKey: keys.workouts, queryFn: listWorkouts })

/** Saves a finished workout and refreshes what depends on it (workout list, exercise history) */
export function useSaveWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (workout: Workout) => saveWorkout(workout),
    onSuccess: () =>
      Promise.all([qc.invalidateQueries({ queryKey: keys.workouts }), qc.invalidateQueries({ queryKey: keys.history.all })]),
  })
}
