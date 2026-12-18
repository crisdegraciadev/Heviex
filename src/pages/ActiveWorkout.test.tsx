import { afterEach, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import { listWorkouts } from '@/api/workouts'
import { getActiveWorkout, setActiveWorkout } from '@/features/workout/activeWorkout'
import { renderApp } from '@/test/render'
import { workout } from '@/test/fixtures'

afterEach(() => setActiveWorkout(null))

const start = () => setActiveWorkout(workout('w1', new Date().toISOString(), [], 'Torso'))

it('adds exercises and sets, marks them done and saves only the done sets', async () => {
  start()
  const { user } = renderApp('/workout/active')
  expect(await screen.findByRole('textbox', { name: 'Nombre del entreno' })).toHaveValue('Torso')

  await user.click(screen.getByRole('button', { name: 'Añadir ejercicio' }))
  await user.type(await screen.findByRole('searchbox', { name: 'Buscar ejercicio' }), 'bench')
  await user.click(screen.getByRole('button', { name: /Bench Press/ }))
  const block = await screen.findByRole('region', { name: 'Bench Press' })

  await user.type(within(block).getByRole('textbox', { name: 'Kg serie 1' }), '62,5')
  await user.type(within(block).getByRole('textbox', { name: 'Reps serie 1' }), '8')
  await user.click(within(block).getByRole('button', { name: 'Añadir serie' }))
  expect(within(block).getByRole('textbox', { name: 'Kg serie 2' })).toHaveValue('62,5') // copies the previous set

  await user.click(within(block).getByRole('button', { name: 'Completar serie 1' }))
  expect(within(block).getByRole('button', { name: 'Completar serie 1' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('Descanso')).toBeInTheDocument()
  expect(screen.getByText(/1 serie$/)).toHaveTextContent('Volumen 500 kg · 1 serie')

  await user.click(screen.getByRole('button', { name: 'Terminar' }))
  await user.click(within(await screen.findByRole('dialog', { name: '¿Terminar entreno?' })).getByRole('button', { name: 'Guardar' }))
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent(/^\/$/))
  expect(getActiveWorkout()).toBeNull()
  const [saved] = await listWorkouts()
  expect(saved).toMatchObject({ name: 'Torso', exercises: [{ exerciseId: 'Bench_Press', sets: [{ weight: 62.5, reps: 8, done: true }] }] })
  expect(saved.exercises[0].sets).toHaveLength(1)
  expect(saved.finishedAt).toBeTruthy()
})

it('cannot save without done sets, and discarding clears the workout', async () => {
  start()
  const { user } = renderApp('/workout/active')
  await user.click(await screen.findByRole('button', { name: 'Terminar' }))
  const sheet = await screen.findByRole('dialog', { name: '¿Terminar entreno?' })
  expect(within(sheet).getByRole('button', { name: 'Guardar' })).toBeDisabled()
  await user.click(within(sheet).getByRole('button', { name: 'Descartar entreno' }))
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent(/^\/$/))
  expect(getActiveWorkout()).toBeNull()
  expect(await listWorkouts()).toEqual([])
})
