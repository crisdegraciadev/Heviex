import { readJson, writeJson } from '@/api/storage'
import { uid } from '@/lib/format'
import type { ExerciseNote } from '@/types'

// Notas personales por ejercicio (lista, la más reciente primero)

const KEY = 'heviex.exerciseNotes'
type Store = Record<string, ExerciseNote[]>

function read(): Store {
  const raw = readJson<Record<string, ExerciseNote[] | string>>(KEY, {})
  // Formato antiguo: una sola nota de texto por ejercicio
  for (const k in raw) if (typeof raw[k] === 'string') raw[k] = [{ id: uid(), text: raw[k], updatedAt: new Date().toISOString() }]
  return raw as Store
}

export async function listExerciseNotes(exerciseId: string): Promise<ExerciseNote[]> {
  return read()[exerciseId] ?? []
}

/** Crea la nota si su id no existe; si existe, la sustituye */
export async function saveExerciseNote(exerciseId: string, note: ExerciseNote): Promise<void> {
  const notes = read()
  const list = notes[exerciseId] ?? []
  const i = list.findIndex((n) => n.id === note.id)
  if (i >= 0) list[i] = note
  else list.unshift(note)
  notes[exerciseId] = list
  writeJson(KEY, notes)
}

export async function deleteExerciseNote(exerciseId: string, noteId: string): Promise<void> {
  const notes = read()
  notes[exerciseId] = (notes[exerciseId] ?? []).filter((n) => n.id !== noteId)
  if (!notes[exerciseId].length) delete notes[exerciseId]
  writeJson(KEY, notes)
}
