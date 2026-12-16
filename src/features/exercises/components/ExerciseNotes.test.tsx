import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ExerciseNotes from '@/features/exercises/components/ExerciseNotes'
import { renderWithProviders } from '@/test/render'

const stored = () => JSON.parse(localStorage.getItem('heviex.exerciseNotes') ?? '{}').Crunch ?? []

describe('ExerciseNotes', () => {
  it('añade, edita y elimina notas desde la hoja', async () => {
    const { user } = renderWithProviders(<ExerciseNotes exerciseId="Crunch" />)

    // añadir (sin texto no se puede guardar)
    await user.click(screen.getByRole('button', { name: /Añadir nota/ }))
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
    await user.type(screen.getByLabelText('Nota'), 'Agarre neutro')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Agarre neutro')).toBeInTheDocument()
    expect(stored()).toHaveLength(1)

    // editar tocando la nota
    await user.click(screen.getByText('Agarre neutro'))
    const field = screen.getByLabelText('Nota')
    await user.clear(field)
    await user.type(field, 'Banco en 3')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Banco en 3')).toBeInTheDocument()
    expect(stored()).toEqual([expect.objectContaining({ text: 'Banco en 3' })])

    // eliminar
    await user.click(screen.getByText('Banco en 3'))
    await user.click(screen.getByRole('button', { name: 'Eliminar' }))
    await waitFor(() => expect(screen.queryByText('Banco en 3')).not.toBeInTheDocument())
    expect(stored()).toEqual([])
  })
})
