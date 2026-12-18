import { beforeEach, describe, expect, it, vi } from 'vitest'
import { startSession } from '@/api/auth'
import { createExercise, listExercises } from '@/api/exercises'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api/notes'
import { listExerciseHistory, listWorkouts, saveWorkout } from '@/api/workouts'
import { set, workout } from '@/test/fixtures'
import { resetFake, tables } from '@/test/supabaseFake'

// Same API as with localStorage, but against Supabase (faked in memory)
vi.mock('@/api/supabase', async (orig) => ({ ...(await orig()), db: (await import('@/test/supabaseFake')).fakeDb }))

beforeEach(resetFake)

describe('api with Supabase', () => {
  it('custom exercises: saved to the account and merged with the catalog', async () => {
    await createExercise({ name: 'Abductor casero', muscle: 'abductors', equipment: null })
    expect(tables.custom_exercises).toHaveLength(1)
    const list = await listExercises()
    expect(list[0]).toMatchObject({ name: 'Abductor casero', custom: true })
    expect(list).toHaveLength(5)
  })

  it('notes: creates (newest first), edits without moving and deletes', async () => {
    await saveExerciseNote('Crunch', { id: 'a', text: 'primera', updatedAt: '2026-01-01' })
    await saveExerciseNote('Crunch', { id: 'b', text: 'segunda', updatedAt: '2026-01-02' })
    await saveExerciseNote('Bench_Press', { id: 'c', text: 'otro ejercicio', updatedAt: '2026-01-02' })
    expect((await listExerciseNotes('Crunch')).map((n) => n.text)).toEqual(['segunda', 'primera'])

    await saveExerciseNote('Crunch', { id: 'a', text: 'editada', updatedAt: '2026-01-03' })
    expect(await listExerciseNotes('Crunch')).toEqual([
      { id: 'b', text: 'segunda', updatedAt: '2026-01-02' },
      { id: 'a', text: 'editada', updatedAt: '2026-01-03' },
    ])

    await deleteExerciseNote('Crunch', 'b')
    expect((await listExerciseNotes('Crunch')).map((n) => n.id)).toEqual(['a'])
  })

  it('workouts: lists newest to oldest and history per exercise', async () => {
    await saveWorkout(workout('w1', '2026-01-01T10:00:00Z', [['Crunch', [set(null, 20)]]]))
    await saveWorkout(workout('w2', '2026-01-05T10:00:00Z', [['Bench_Press', [set(60, 8)]]]))
    expect((await listWorkouts()).map((w) => w.id)).toEqual(['w2', 'w1'])
    expect((await listExerciseHistory('Crunch')).map((h) => h.workout.id)).toEqual(['w1'])
  })

  it('the first (anonymous) session uploads on-device data and deletes it locally', async () => {
    localStorage.setItem('heviex.customExercises', JSON.stringify([{ id: 'e1', name: 'Mío', custom: true }]))
    localStorage.setItem('heviex.exerciseNotes', JSON.stringify({ Crunch: [{ id: 'n1', text: 'nota', updatedAt: '2026-01-01' }], Bench_Press: 'formato antiguo' }))
    localStorage.setItem('heviex.workouts', JSON.stringify([workout('w1', '2026-01-01T10:00:00Z', [])]))

    await startSession()

    expect(tables.custom_exercises.map((r) => r.id)).toEqual(['e1'])
    expect(tables.exercise_notes.map((r) => [r.exercise_id, r.text])).toEqual([
      ['Crunch', 'nota'],
      ['Bench_Press', 'formato antiguo'],
    ])
    expect(tables.workouts.map((r) => r.id)).toEqual(['w1'])
    expect(Object.keys(localStorage).filter((k) => k.startsWith('heviex.'))).toEqual([])

    // with an existing session nothing is uploaded again
    localStorage.setItem('heviex.workouts', JSON.stringify([workout('w2', '2026-01-02T10:00:00Z', [])]))
    await startSession()
    expect(tables.workouts.map((r) => r.id)).toEqual(['w1'])
  })
})
