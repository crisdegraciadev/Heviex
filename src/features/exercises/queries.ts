import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { createExercise, listExercises, type NewExercise } from '@/api/exercises'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api/notes'
import { listExerciseHistory } from '@/api/workouts'
import type { ExerciseNote } from '@/types'

// Claves de caché: un sitio para todas, así invalidar es fácil (p. ej. al guardar un entreno → keys.history)
export const exerciseKeys = {
  all: ['exercises'] as const,
  notes: (id: string) => ['notes', id] as const,
  /** prefijo ['history'] = historial de todos los ejercicios (se invalida al guardar un entreno) */
  history: (id: string) => ['history', id] as const,
}

// El catálogo es estático: no caduca. Se precarga al arrancar (src/preload.ts)
export const exercisesQuery = queryOptions({ queryKey: exerciseKeys.all, queryFn: listExercises, staleTime: Infinity })

/** Lista completa (catálogo + custom). Suspende si no está precargada */
export const useExercises = () => useSuspenseQuery(exercisesQuery).data

export const useExercise = (id: string | undefined) => useExercises().find((e) => e.id === id)

export function useCreateExercise() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: NewExercise) => createExercise(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: exerciseKeys.all }),
  })
}

export const useExerciseHistory = (id: string) =>
  useQuery({ queryKey: exerciseKeys.history(id), queryFn: () => listExerciseHistory(id) })

export const useExerciseNotes = (id: string) => useQuery({ queryKey: exerciseKeys.notes(id), queryFn: () => listExerciseNotes(id) })

export function useExerciseNoteMutations(id: string) {
  const qc = useQueryClient()
  const onSuccess = () => qc.invalidateQueries({ queryKey: exerciseKeys.notes(id) })
  return {
    save: useMutation({ mutationFn: (note: ExerciseNote) => saveExerciseNote(id, note), onSuccess }),
    remove: useMutation({ mutationFn: (noteId: string) => deleteExerciseNote(id, noteId), onSuccess }),
  }
}
