import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveWorkout } from '@/api/workouts'
import type { Workout } from '@/types'

export const workoutKeys = { all: ['workouts'] as const }

/** Guarda un entreno terminado y refresca lo que depende de él (lista de entrenos, historial de ejercicios) */
export function useSaveWorkout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (workout: Workout) => saveWorkout(workout),
    onSuccess: () =>
      Promise.all([qc.invalidateQueries({ queryKey: workoutKeys.all }), qc.invalidateQueries({ queryKey: ['history'] })]),
  })
}
