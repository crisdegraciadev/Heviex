import { expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import { WORKOUTS_KEY } from '@/api/workouts'
import RoutineProgress from '@/features/routines/components/RoutineProgress'
import { renderWithProviders } from '@/test/render'
import type { Workout } from '@/types'

const day = 864e5
const workout = (id: string, daysAgo: number, kg: number, minutes: number): Workout => {
  const start = Date.now() - daysAgo * day
  return {
    id,
    name: 'Pierna',
    routineId: 'r1',
    startedAt: new Date(start).toISOString(),
    finishedAt: new Date(start + minutes * 60_000).toISOString(),
    exercises: [{ id: 'e', exerciseId: 'Barbell_Squat', sets: [{ id: 's', weight: kg, reps: 10, done: true }] }],
  }
}

it('shows the latest value and its change, by metric and range', async () => {
  localStorage.setItem(WORKOUTS_KEY, JSON.stringify([workout('old', 200, 50, 40), workout('a', 30, 80, 45), workout('b', 2, 100, 50)]))
  const { user } = renderWithProviders(<RoutineProgress routineId="r1" />)

  // 3 months by default: the two recent workouts (800 → 1000 kg)
  expect(await screen.findByText('1000')).toBeInTheDocument()
  expect(screen.getByText(/\+25 % desde/)).toBeInTheDocument()
  expect(within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true })).toHaveLength(2)

  await user.click(screen.getByRole('radio', { name: 'Duración' }))
  expect(screen.getByText('50')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Periodo' }))
  await user.click(await screen.findByRole('button', { name: 'Siempre' }))
  expect(screen.getByText(/\+25 % desde/)).toBeInTheDocument() // 40 → 50 min
  expect(within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true })).toHaveLength(3)
})

it('without workouts of the routine it says so', async () => {
  renderWithProviders(<RoutineProgress routineId="r1" />)
  expect(await screen.findByText(/Aún no has hecho esta rutina/)).toBeInTheDocument()
})
