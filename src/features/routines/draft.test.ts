import { describe, expect, it } from 'vitest'
import { fromDraft, nextSet, parseAmount, toDraft } from '@/features/routines/draft'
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
      exercises: [{ id: 'x', exerciseId: 'Barbell_Squat', sets: [{ id: 's1', weight: 62.5, reps: 8 }, { id: 's2', weight: null, reps: null }] }],
    }
    const draft = toDraft(routine)
    expect(draft.exercises[0].sets.map((s) => [s.weight, s.reps])).toEqual([
      ['62,5', '8'],
      ['', ''],
    ])
    expect(fromDraft(draft, routine)).toEqual(routine)
  })

  it('a new set copies the previous one', () => {
    const s = nextSet([{ id: 'a', weight: '60', reps: '10' }])
    expect(s).toMatchObject({ weight: '60', reps: '10' })
    expect(s.id).not.toBe('a')
    expect(nextSet([])).toMatchObject({ weight: '', reps: '' })
  })
})
