import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteRoutine, listRoutines, saveRoutine } from '@/api/routines'
import type { Routine } from '@/types'

export const routineKeys = { all: ['routines'] as const }

export const useRoutines = () => useQuery({ queryKey: routineKeys.all, queryFn: listRoutines })

/** One routine from the cached list. data: undefined = loading · null = doesn't exist */
export const useRoutine = (id: string | undefined) =>
  useQuery({ queryKey: routineKeys.all, queryFn: listRoutines, select: (list) => list.find((r) => r.id === id) ?? null })

export function useSaveRoutine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (routine: Routine) => saveRoutine(routine),
    onSuccess: () => qc.invalidateQueries({ queryKey: routineKeys.all }),
  })
}

export function useDeleteRoutine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteRoutine(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: routineKeys.all }),
  })
}
