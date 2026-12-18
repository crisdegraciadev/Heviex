import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { createExercise, listExercises, type NewExercise } from '@/api/exercises'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api/notes'
import { listExerciseHistory } from '@/api/workouts'
import { keys } from '@/lib/queryKeys'
import type { ExerciseNote } from '@/types'


// The catalog is static: it never goes stale. Preloaded at startup (src/preload.ts)
export const exercisesQuery = queryOptions({ queryKey: keys.exercises, queryFn: listExercises, staleTime: Infinity })

/** Full list (catalog + custom). Suspends if not preloaded */
export const useExercises = () => useSuspenseQuery(exercisesQuery).data

export const useExercise = (id: string | undefined) => useExercises().find((e) => e.id === id)

export function useCreateExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: NewExercise) => createExercise(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.exercises }),
  })
}

export const useExerciseHistory = (id: string) =>
  useQuery({ queryKey: keys.history.exercise(id), queryFn: () => listExerciseHistory(id) })

export const useExerciseNotes = (id: string) => useQuery({ queryKey: keys.notes(id), queryFn: () => listExerciseNotes(id) })

export function useExerciseNoteMutations(id: string) {
  const qc = useQueryClient()
  const onSuccess = () => qc.invalidateQueries({ queryKey: keys.notes(id) })
  return {
    save: useMutation({ mutationFn: (note: ExerciseNote) => saveExerciseNote(id, note), onSuccess }),
    remove: useMutation({ mutationFn: (noteId: string) => deleteExerciseNote(id, noteId), onSuccess }),
  }
}
