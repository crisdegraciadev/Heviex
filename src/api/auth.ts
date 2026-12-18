import { CUSTOM_KEY } from '@/api/exercises'
import { NOTES_KEY, readLocalNotes } from '@/api/notes'
import { readJson } from '@/api/storage'
import { ROUTINES_KEY, readLocalRoutines } from '@/api/routines'
import { db, must } from '@/api/supabase'
import { WORKOUTS_KEY, readLocalWorkouts } from '@/api/workouts'
import type { Exercise } from '@/types'

// Session without login: the first time an anonymous Supabase user is created for this device (the session is
// stored and refreshes itself). RLS works the same. To add login later, link an email to this same user
// (db.auth.updateUser) and nothing is lost.

/** Ensures there is a session before reading or writing data. Does nothing without backend */
export async function startSession(): Promise<void> {
  if (!db) return
  const { data } = await db.auth.getSession()
  if (data.session) return
  must(await db.auth.signInAnonymously())
  await uploadLocalData() // first session: uploads whatever was on the device
}

/** Uploads to the account what was stored on the device before having a backend, and deletes it locally */
export async function uploadLocalData(): Promise<void> {
  if (!db) return
  const custom = readJson<Exercise[]>(CUSTOM_KEY, [])
  const notes = Object.entries(readLocalNotes()).flatMap(([exerciseId, list]) =>
    list.map((n) => ({ id: n.id, exercise_id: exerciseId, text: n.text, updated_at: n.updatedAt })),
  )
  const workouts = readLocalWorkouts().map((w) => ({ id: w.id, started_at: w.startedAt, data: w }))
  const routines = readLocalRoutines().map((r) => ({ id: r.id, created_at: r.createdAt, data: r }))
  const onConflict = 'user_id,id'
  if (custom.length) must(await db.from('custom_exercises').upsert(custom.map((e) => ({ id: e.id, data: e })), { onConflict }))
  if (notes.length) must(await db.from('exercise_notes').upsert(notes, { onConflict }))
  if (workouts.length) must(await db.from('workouts').upsert(workouts, { onConflict }))
  if (routines.length) must(await db.from('routines').upsert(routines, { onConflict }))
  for (const key of [CUSTOM_KEY, NOTES_KEY, WORKOUTS_KEY, ROUTINES_KEY]) localStorage.removeItem(key)
}
