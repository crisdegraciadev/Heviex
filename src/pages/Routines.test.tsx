import { expect, it, vi } from 'vitest'
import * as routinesApi from '@/api/routines'
import { screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '@/test/render'

it('create, view, edit and delete a routine', async () => {
  const { user } = renderApp('/workout')
  expect(await screen.findByText(/Aún no tienes rutinas/)).toBeInTheDocument()
  expect(screen.getByText(/Mis rutinas ·/)).toHaveTextContent('Mis rutinas · 0 rutinas')

  // create: name + exercise from the library with 2 sets (the 2nd copies the 1st)
  await user.click(screen.getAllByRole('button', { name: 'Crear rutina' })[0]) // header (+); the empty state has another one
  // router navigations are transitions: on a slow CI they may commit after the click resolves
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent('/workout/routines/new'))
  const save = screen.getByRole('button', { name: 'Guardar' })
  expect(save).toBeDisabled()
  await user.type(screen.getByRole('textbox', { name: 'Nombre de la rutina' }), 'Torso')
  await user.click(screen.getByRole('button', { name: 'Añadir ejercicio' }))
  await user.type(await screen.findByRole('searchbox', { name: 'Buscar ejercicio' }), 'bench')
  await user.click(screen.getByRole('button', { name: /Bench Press/ }))
  await user.type(screen.getByRole('textbox', { name: 'Kg serie 1' }), '62,5')
  await user.type(screen.getByRole('textbox', { name: 'Reps serie 1' }), '8')
  await user.click(screen.getByRole('button', { name: 'Añadir serie' }))
  expect(screen.getByRole('textbox', { name: 'Kg serie 2' })).toHaveValue('62,5')
  await user.click(save)

  // list
  expect(await screen.findByRole('button', { name: /Torso/ })).toHaveTextContent('1 ejercicio · 2 series')
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent(/^\/workout$/))
  expect(screen.getByText(/Mis rutinas ·/)).toHaveTextContent('Mis rutinas · 1 rutina')

  // detail
  await user.click(screen.getByRole('button', { name: /Torso/ }))
  expect(await screen.findByRole('heading', { name: 'Torso' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Bench Press/ })).toHaveTextContent('Pecho · 2 series') // main muscle · working sets
  expect(screen.getAllByText('62,5')).toHaveLength(2)

  // edit: rename and drop the 2nd set
  // edit and delete live in the options sheet (⋯)
  await user.click(screen.getByRole('button', { name: 'Opciones de la rutina' }))
  await user.click(await screen.findByRole('button', { name: 'Editar rutina' }))
  const name = await screen.findByRole('textbox', { name: 'Nombre de la rutina' })
  await user.clear(name)
  await user.type(name, 'Torso A')
  // the set number opens its sheet: mark the 1st as approach (A) and delete the 2nd
  await user.click(screen.getByRole('button', { name: /^Serie 1:/ }))
  await user.click(
    within(await screen.findByRole('dialog', { name: 'Selecciona el tipo de serie' })).getByRole('button', {
      name: /Serie de aproximación/,
    }),
  )
  expect(await screen.findByRole('button', { name: /^Serie de aproximación:/ })).toHaveTextContent('A')
  await user.click(screen.getByRole('button', { name: /^Serie 1:/ })) // the old 2nd, now numbered 1
  await user.click(
    within(await screen.findByRole('dialog', { name: 'Selecciona el tipo de serie' })).getByRole('button', { name: 'Eliminar serie' }),
  )
  await waitFor(() => expect(screen.queryByRole('button', { name: /^Serie 1:/ })).not.toBeInTheDocument())
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByRole('heading', { name: 'Torso A' })).toBeInTheDocument()
  expect(screen.getAllByText('62,5')).toHaveLength(1)
  expect(screen.getByText('A')).toBeInTheDocument() // approach set label in the detail

  // delete (with confirmation)
  await user.click(screen.getByRole('button', { name: 'Opciones de la rutina' }))
  await user.click(await screen.findByRole('button', { name: 'Eliminar rutina' }))
  await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Eliminar' }))
  expect(await screen.findByText(/Aún no tienes rutinas/)).toBeInTheDocument()
})

it('an unknown routine goes back to the list', async () => {
  renderApp('/workout/routines/missing')
  expect(await screen.findByRole('heading', { name: 'Entrenamiento' })).toBeInTheDocument()
})

it('the exercise picker filters by equipment and muscle like the Exercises page', async () => {
  const { user } = renderApp('/workout/routines/new')
  await user.click(await screen.findByRole('button', { name: 'Añadir ejercicio' }))
  const picker = await screen.findByRole('dialog', { name: 'Añadir ejercicio' })
  await user.click(within(picker).getByRole('button', { name: /Equipo/ }))
  await user.click(screen.getByRole('button', { name: /Barra$/ }))
  await user.click(screen.getByRole('button', { name: 'Mostrar 2 resultados' }))
  await user.click(within(picker).getByRole('button', { name: /Músculos/ }))
  await user.click(screen.getByRole('button', { name: /^Pecho$/ }))
  await user.click(screen.getByRole('button', { name: 'Mostrar 1 resultado' }))

  const rows = within(picker).getAllByRole('button', { name: /Bench|Squat|Crunch|Curl/ })
  expect(rows.map((r) => r.textContent)).toEqual([expect.stringContaining('Bench Press')])
  await user.click(rows[0])
  expect(await screen.findByRole('region', { name: 'Bench Press' })).toBeInTheDocument()
})

it('a failed save shows the error as a toast and stays in the editor', async () => {
  vi.spyOn(routinesApi, 'saveRoutine').mockRejectedValueOnce(new Error('Sin conexión'))
  const { user } = renderApp('/workout/routines/new')
  await user.type(await screen.findByRole('textbox', { name: 'Nombre de la rutina' }), 'Torso')
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByText('Sin conexión')).toBeInTheDocument()
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent('/workout/routines/new'))
})

it('searches routines by name, ignoring accents, and keeps the search in the URL', async () => {
  const { user } = renderApp('/workout')
  for (const name of ['Pierna', 'Tracción']) {
    await user.click((await screen.findAllByRole('button', { name: 'Crear rutina' }))[0])
    await user.type(await screen.findByRole('textbox', { name: 'Nombre de la rutina' }), name)
    await user.click(screen.getByRole('button', { name: 'Añadir ejercicio' }))
    await user.click(await screen.findByRole('button', { name: /Bench Press/ }))
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    await screen.findByRole('button', { name: new RegExp(name) })
  }
  await user.type(screen.getByRole('searchbox', { name: 'Buscar rutina' }), 'traccion')
  expect(screen.getByRole('button', { name: /Tracción/ })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Pierna/ })).not.toBeInTheDocument()
  expect(screen.getByTestId('url')).toHaveTextContent('/workout?q=traccion')
  await user.clear(screen.getByRole('searchbox', { name: 'Buscar rutina' }))
  await user.type(screen.getByRole('searchbox', { name: 'Buscar rutina' }), 'zzz')
  expect(screen.getByText('Sin resultados.')).toBeInTheDocument()
})

it('does not save an empty routine or a repeated name, and says why', async () => {
  const { user } = renderApp('/workout/routines/new')
  await user.type(await screen.findByRole('textbox', { name: 'Nombre de la rutina' }), 'Pierna')
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByText('Añade al menos un ejercicio')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Añadir ejercicio' }))
  await user.click(await screen.findByRole('button', { name: /Bench Press/ }))
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent(/^\/workout$/))

  await user.click(screen.getAllByRole('button', { name: 'Crear rutina' })[0])
  await user.type(await screen.findByRole('textbox', { name: 'Nombre de la rutina' }), ' PIERNA ')
  await user.click(screen.getByRole('button', { name: 'Añadir ejercicio' }))
  await user.click(await screen.findByRole('button', { name: /Bench Press/ }))
  await user.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(await screen.findByText('Ya tienes una rutina con ese nombre')).toBeInTheDocument()
  expect(screen.getByTestId('url')).toHaveTextContent('/workout/routines/new')
})

it('"Empezar entreno" starts a workout from the routine (and never overwrites one in progress)', async () => {
  const { setActiveWorkout, getActiveWorkout } = await import('@/features/workout/activeWorkout')
  const routine = { id: 'r1', name: 'Pierna', createdAt: '2026-01-01T00:00:00Z', exercises: [{ id: 'e1', exerciseId: 'Bench_Press', sets: [{ id: 's1', weight: 60, reps: 8 }] }] }
  await routinesApi.saveRoutine(routine)

  const first = renderApp('/workout/routines/r1')
  expect(await screen.findByRole('heading', { name: 'Estadísticas' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'Ejercicios' })).toBeInTheDocument()
  await first.user.click(screen.getByRole('button', { name: 'Empezar entreno' }))
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent('/workout/active'))
  const started = getActiveWorkout()
  expect(started).toMatchObject({ name: 'Pierna', exercises: [{ exerciseId: 'Bench_Press', sets: [{ weight: 60, reps: 8, done: false }] }] })
  first.unmount()

  // already in progress: back to it, unchanged
  const second = renderApp('/workout/routines/r1')
  await second.user.click(await screen.findByRole('button', { name: 'Empezar entreno' }))
  await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent('/workout/active'))
  expect(getActiveWorkout()).toBe(started)
  setActiveWorkout(null)
})
