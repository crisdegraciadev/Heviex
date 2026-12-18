import { describe, expect, it } from 'vitest'
import { createExercise, listExercises } from '@/api/exercises'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api/notes'
import { deleteRoutine, listRoutines, saveRoutine } from '@/api/routines'
import { listExerciseHistory, listWorkouts, saveWorkout } from '@/api/workouts'
import { set, workout } from '@/test/fixtures'

describe('api: exercises', () => {
  it('lists catalog + custom sorted by name', async () => {
    await createExercise({ name: '  Abductor casero  ', muscle: 'abductors', equipment: null })
    const list = await listExercises()
    expect(list[0]).toMatchObject({ name: 'Abductor casero', custom: true, primaryMuscles: ['abductors'] })
    expect(list).toHaveLength(5)
  })

  it('does not create exercises without a name', async () => {
    await expect(createExercise({ name: '   ', muscle: 'chest', equipment: null })).rejects.toThrow()
  })
})

describe('api: notes', () => {
  it('creates (newest first), edits and deletes', async () => {
    await saveExerciseNote('Crunch', { id: 'a', text: 'primera', updatedAt: '2026-01-01' })
    await saveExerciseNote('Crunch', { id: 'b', text: 'segunda', updatedAt: '2026-01-02' })
    expect((await listExerciseNotes('Crunch')).map((n) => n.text)).toEqual(['segunda', 'primera'])

    await saveExerciseNote('Crunch', { id: 'a', text: 'editada', updatedAt: '2026-01-03' })
    expect((await listExerciseNotes('Crunch')).map((n) => n.text)).toEqual(['segunda', 'editada'])

    await deleteExerciseNote('Crunch', 'b')
    await deleteExerciseNote('Crunch', 'a')
    expect(await listExerciseNotes('Crunch')).toEqual([])
    expect(localStorage.getItem('heviex.exerciseNotes')).toBe('{}')
  })

  it('migrates the old format (one text note per exercise)', async () => {
    localStorage.setItem('heviex.exerciseNotes', JSON.stringify({ Crunch: 'nota vieja' }))
    expect(await listExerciseNotes('Crunch')).toEqual([expect.objectContaining({ text: 'nota vieja' })])
  })
})

describe('api: workouts and history', () => {
  it('sorts workouts newest to oldest and replaces by id', async () => {
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', []))
    await saveWorkout(workout('w2', '2026-12-05T10:00:00Z', []))
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', [], 'Renombrado'))
    const list = await listWorkouts()
    expect(list.map((w) => w.id)).toEqual(['w2', 'w1'])
    expect(list[1].name).toBe('Renombrado')
  })

  it('history: only workouts with the exercise, merging its sets if it appears twice', async () => {
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', [['Crunch', [set(null, 20)]], ['Bench_Press', [set(60, 8)]], ['Crunch', [set(null, 15)]]]))
    await saveWorkout(workout('w2', '2026-12-05T10:00:00Z', [['Bench_Press', [set(70, 5)]]]))
    const history = await listExerciseHistory('Crunch')
    expect(history).toHaveLength(1)
    expect(history[0].sets.map((s) => s.reps)).toEqual([20, 15])
  })
})

describe('api: routines', () => {
  const routine = (id: string, createdAt: string, name = 'Pierna') => ({ id, name, createdAt, exercises: [{ id: 'x', exerciseId: 'Bench_Press', sets: [] }] })

  it('creates (newest first), replaces by id and deletes', async () => {
    await saveRoutine(routine('a', '2026-01-01T00:00:00Z'))
    await saveRoutine(routine('b', '2026-01-02T00:00:00Z', '  Torso  '))
    expect((await listRoutines()).map((r) => r.name)).toEqual(['Torso', 'Pierna'])

    await saveRoutine(routine('a', '2026-01-01T00:00:00Z', 'Pierna B'))
    expect((await listRoutines()).map((r) => r.name)).toEqual(['Torso', 'Pierna B'])

    await deleteRoutine('b')
    expect((await listRoutines()).map((r) => r.id)).toEqual(['a'])
  })

  it('rejects a routine without exercises or with a repeated name (ignoring case and spaces)', async () => {
    await expect(saveRoutine({ ...routine('c', '2026-01-01T00:00:00Z'), exercises: [] })).rejects.toThrow('Añade al menos un ejercicio')
    await saveRoutine(routine('a', '2026-01-01T00:00:00Z', 'Pierna'))
    await expect(saveRoutine(routine('b', '2026-01-02T00:00:00Z', ' pierna '))).rejects.toThrow('Ya tienes una rutina con ese nombre')
    await saveRoutine(routine('a', '2026-01-01T00:00:00Z', 'PIERNA')) // renaming itself is fine
  })

  it('rejects a routine without a name', async () => {
    await expect(saveRoutine(routine('c', '2026-01-01T00:00:00Z', '   '))).rejects.toThrow()
  })
})
