import { describe, expect, it } from 'vitest'
import { fromDraft, nextSet, parseAmount, setLabels, toDraft, workoutFromRoutine } from '@/features/routines/draft'
import type { Routine } from '@/types'

describe('routine draft', () => {
  it('parses kg/reps typed with comma or dot; empty or invalid → null', () => {
    expect(parseAmount('62,5')).toBe(62.5)
    expect(parseAmount('8')).toBe(8)
    expect(parseAmount('')).toBeNull()
    expect(parseAmount('1,2,3')).toBeNull()
  })

  it('round-trips a routine through the editor', () => {
    const routine: Routine = {
      id: 'r1',
      name: 'Pierna',
      createdAt: '2026-01-01',
      exercises: [
        {
          id: 'x',
          exerciseId: 'Barbell_Squat',
          sets: [
            { id: 's0', weight: 20, reps: 10, warmup: true },
            { id: 's1', weight: 62.5, reps: 8 },
            { id: 's2', weight: null, reps: null },
          ],
        },
      ],
    }
    const draft = toDraft(routine)
    expect(draft.exercises[0].sets.map((s) => [s.weight, s.reps])).toEqual([
      ['20', '10'],
      ['62,5', '8'],
      ['', ''],
    ])
    expect(fromDraft(draft, routine)).toEqual(routine)
  })

  it('a new set copies the previous kg/reps but is always a normal set', () => {
    const s = nextSet([{ id: 'a', weight: '60', reps: '10', warmup: true }])
    expect(s).toEqual({ id: expect.any(String), weight: '60', reps: '10' })
    expect(s.id).not.toBe('a')
    expect(nextSet([])).toMatchObject({ weight: '', reps: '' })
  })
  it('labels approach sets A and numbers only the normal ones', () => {
    expect(setLabels([{ warmup: true }, {}, { warmup: true }, {}])).toEqual(['A', '1', 'A', '2'])
  })
})

it('workoutFromRoutine copies the exercises and target sets, none done', () => {
  const r = { id: 'r', name: 'Pierna', createdAt: '2026-01-01T00:00:00Z', exercises: [{ id: 'e', exerciseId: 'Barbell_Squat', sets: [{ id: 's', weight: 80, reps: 8, warmup: true as const }] }] }
  const w = workoutFromRoutine(r, new Date('2026-02-01T10:00:00Z'))
  expect(w).toMatchObject({ name: 'Pierna', startedAt: '2026-02-01T10:00:00.000Z', exercises: [{ exerciseId: 'Barbell_Squat', sets: [{ weight: 80, reps: 8, done: false }] }] })
  expect(w.id).not.toBe('r')
})
