import { describe, expect, it } from 'vitest'
import { createExercise, listExercises } from '@/api/exercises'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api/notes'
import { listExerciseHistory, listWorkouts, saveWorkout } from '@/api/workouts'
import { set, workout } from '@/test/fixtures'

describe('api: ejercicios', () => {
  it('lista catálogo + custom ordenados por nombre', async () => {
    await createExercise({ name: '  Abductor casero  ', muscle: 'abductors', equipment: null })
    const list = await listExercises()
    expect(list[0]).toMatchObject({ name: 'Abductor casero', custom: true, primaryMuscles: ['abductors'] })
    expect(list).toHaveLength(5)
  })

  it('no crea ejercicios sin nombre', async () => {
    await expect(createExercise({ name: '   ', muscle: 'chest', equipment: null })).rejects.toThrow()
  })
})

describe('api: notas', () => {
  it('crea (la más reciente primero), edita y borra', async () => {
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

  it('migra el formato antiguo (una nota de texto por ejercicio)', async () => {
    localStorage.setItem('heviex.exerciseNotes', JSON.stringify({ Crunch: 'nota vieja' }))
    expect(await listExerciseNotes('Crunch')).toEqual([expect.objectContaining({ text: 'nota vieja' })])
  })
})

describe('api: entrenos e historial', () => {
  it('ordena entrenos del más reciente al más antiguo y sustituye por id', async () => {
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', []))
    await saveWorkout(workout('w2', '2026-12-05T10:00:00Z', []))
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', [], 'Renombrado'))
    const list = await listWorkouts()
    expect(list.map((w) => w.id)).toEqual(['w2', 'w1'])
    expect(list[1].name).toBe('Renombrado')
  })

  it('historial: solo entrenos con el ejercicio y junta sus series si aparece dos veces', async () => {
    await saveWorkout(workout('w1', '2026-12-01T10:00:00Z', [['Crunch', [set(null, 20)]], ['Bench_Press', [set(60, 8)]], ['Crunch', [set(null, 15)]]]))
    await saveWorkout(workout('w2', '2026-12-05T10:00:00Z', [['Bench_Press', [set(70, 5)]]]))
    const history = await listExerciseHistory('Crunch')
    expect(history).toHaveLength(1)
    expect(history[0].sets.map((s) => s.reps)).toEqual([20, 15])
  })
})
