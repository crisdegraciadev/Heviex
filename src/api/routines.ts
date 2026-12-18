import { readJson, writeJson } from '@/api/storage'
import { db, must } from '@/api/supabase'
import type { Routine } from '@/types'

// User routines (templates to start a workout from)

export const ROUTINES_KEY = 'heviex.routines'
export const readLocalRoutines = () => readJson<Routine[]>(ROUTINES_KEY, [])

/** Newest first */
export async function listRoutines(): Promise<Routine[]> {
  if (db) return must(await db.from('routines').select('data').order('created_at', { ascending: false })).map((r) => r.data as Routine)
  return readLocalRoutines().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Creates the routine if its id doesn't exist; otherwise replaces it */
export async function saveRoutine(routine: Routine): Promise<void> {
  const clean = { ...routine, name: routine.name.trim().slice(0, 80) }
  if (!clean.name) throw new Error('El nombre es obligatorio')
  if (db) {
    const row = { id: clean.id, created_at: clean.createdAt, data: clean }
    return void must(await db.from('routines').upsert(row, { onConflict: 'user_id,id' }))
  }
  const list = readLocalRoutines()
  const i = list.findIndex((r) => r.id === clean.id)
  if (i >= 0) list[i] = clean
  else list.push(clean)
  writeJson(ROUTINES_KEY, list)
}

export async function deleteRoutine(id: string): Promise<void> {
  if (db) return void must(await db.from('routines').delete().eq('id', id))
  writeJson(
    ROUTINES_KEY,
    readLocalRoutines().filter((r) => r.id !== id),
  )
}
