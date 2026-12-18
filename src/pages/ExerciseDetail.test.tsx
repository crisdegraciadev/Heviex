import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render'

describe('exercise detail', () => {
  it('opens on Resumen with primary and secondary muscles', async () => {
    renderApp('/exercises/Barbell_Squat')
    expect(await screen.findByRole('heading', { name: 'Barbell Squat' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('data-state', 'active')
    expect(screen.getByText('Cuádriceps')).toBeInTheDocument()
    expect(screen.getByText('Glúteos, Isquios')).toBeInTheDocument()
  })

  it('hides the secondary muscles line when there are none', async () => {
    renderApp('/exercises/Crunch')
    await screen.findByRole('heading', { name: 'Crunch' })
    expect(screen.queryByText('Secundarios')).not.toBeInTheDocument()
  })

  it('switches tab and stores it in the URL', async () => {
    const { user } = renderApp('/exercises/Barbell_Squat')
    await user.click(await screen.findByRole('tab', { name: 'Indicaciones' }))
    expect(screen.getByText('Baja.')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/exercises/Barbell_Squat?tab=instructions')
  })

  it('back goes to the catalog when entered directly', async () => {
    const { user } = renderApp('/exercises/Crunch')
    await user.click(await screen.findByRole('button', { name: 'Volver' }))
    expect(screen.getByTestId('url').textContent).toBe('/exercises')
  })

  it('a non-existent id redirects to the catalog', async () => {
    renderApp('/exercises/missing')
    expect(await screen.findByText('Barbell Squat')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/exercises')
  })
})
