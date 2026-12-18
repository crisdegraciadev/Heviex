import { readJson, writeJson } from '@/api/storage'
import { db, must } from '@/api/supabase'
import { uid } from '@/lib/format'
import type { ExerciseNote } from '@/types'

// Personal notes per exercise (list, newest first)

export const NOTES_KEY = 'heviex.exerciseNotes'
type Store = Record<string, ExerciseNote[]>

export function readLocalNotes(): Store {
  const raw = readJson<Record<string, ExerciseNote[] | string>>(NOTES_KEY, {})
  // Old format: a single text note per exercise
  for (const k in raw) if (typeof raw[k] === 'string') raw[k] = [{ id: uid(), text: raw[k], updatedAt: new Date().toISOString() }]
  return raw as Store
}

export async function listExerciseNotes(exerciseId: string): Promise<ExerciseNote[]> {
  if (!db) return readLocalNotes()[exerciseId] ?? []
  const rows = must(
    await db.from('exercise_notes').select('id, text, updated_at').eq('exercise_id', exerciseId).order('created_at', { ascending: false }),
  )
  return rows.map((r) => ({ id: r.id, text: r.text, updatedAt: r.updated_at }))
}

/** Creates the note if its id doesn't exist; otherwise replaces it */
export async function saveExerciseNote(exerciseId: string, note: ExerciseNote): Promise<void> {
  if (db) {
    const row = { id: note.id, exercise_id: exerciseId, text: note.text, updated_at: note.updatedAt }
    return void must(await db.from('exercise_notes').upsert(row, { onConflict: 'user_id,id' }))
  }
  const notes = readLocalNotes()
  const list = notes[exerciseId] ?? []
  const i = list.findIndex((n) => n.id === note.id)
  if (i >= 0) list[i] = note
  else list.unshift(note)
  notes[exerciseId] = list
  writeJson(NOTES_KEY, notes)
}

export async function deleteExerciseNote(exerciseId: string, noteId: string): Promise<void> {
  if (db) return void must(await db.from('exercise_notes').delete().eq('id', noteId))
  const notes = readLocalNotes()
  notes[exerciseId] = (notes[exerciseId] ?? []).filter((n) => n.id !== noteId)
  if (!notes[exerciseId].length) delete notes[exerciseId]
  writeJson(NOTES_KEY, notes)
}
