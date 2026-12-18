import { expect, it } from 'vitest'
import { routineProgress } from '@/features/routines/progress'
import type { Workout } from '@/types'

const w = (id: string, startedAt: string, minutes: number, routineId = 'r', done = true): Workout => ({
  id,
  name: 'Pierna',
  routineId,
  startedAt,
  finishedAt: new Date(Date.parse(startedAt) + minutes * 60_000).toISOString(),
  exercises: [{ id: 'e', exerciseId: 'Barbell_Squat', sets: [{ id: 's1', weight: 80, reps: 8, done }, { id: 's2', weight: 100, reps: 5, done: false }] }],
})
const now = new Date('2026-12-18T12:00:00Z')
const list = [
  w('c', '2026-12-10T10:00:00Z', 50),
  w('a', '2025-06-01T10:00:00Z', 40),
  w('b', '2026-10-01T10:00:00Z', 45),
  w('other', '2026-12-11T10:00:00Z', 60, 'x'),
  { ...w('running', '2026-12-17T10:00:00Z', 0), finishedAt: undefined },
]

it('one point per finished workout of the routine, oldest first, measuring only done sets', () => {
  expect(routineProgress(list, 'r', 'volume', 'all', now)).toEqual([
    { date: '2025-06-01T10:00:00Z', value: 640 },
    { date: '2026-10-01T10:00:00Z', value: 640 },
    { date: '2026-12-10T10:00:00Z', value: 640 },
  ])
  expect(routineProgress(list, 'r', 'reps', 'all', now).map((p) => p.value)).toEqual([8, 8, 8])
  expect(routineProgress(list, 'r', 'duration', 'all', now).map((p) => p.value)).toEqual([40, 45, 50])
})

it('ranges: last 3 months, last year, always', () => {
  expect(routineProgress(list, 'r', 'duration', 'quarter', now).map((p) => p.value)).toEqual([45, 50])
  expect(routineProgress(list, 'r', 'duration', 'year', now).map((p) => p.value)).toEqual([45, 50])
  expect(routineProgress(list, 'r', 'duration', 'all', now)).toHaveLength(3)
})
