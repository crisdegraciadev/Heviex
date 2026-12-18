import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render'

describe('Exercises page', () => {
  it('shows the catalog with the counter', async () => {
    renderApp('/exercises')
    expect(await screen.findByText('Barbell Squat')).toBeInTheDocument()
    expect(screen.getByText(/Biblioteca/).textContent).toBe('Biblioteca · 4 ejercicios')
  })

  it('searches and stores the query in the URL; warns when nothing matches', async () => {
    const { user } = renderApp('/exercises')
    await user.type(await screen.findByPlaceholderText('Buscar ejercicio'), 'pecho')
    expect(screen.getByText('Bench Press')).toBeInTheDocument()
    expect(screen.queryByText('Barbell Squat')).not.toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/exercises?q=pecho')

    await user.type(screen.getByPlaceholderText('Buscar ejercicio'), 'zzz')
    expect(screen.getByText('Sin resultados.')).toBeInTheDocument()
  })

  it('applies filters from the URL and badges the button with the active count', async () => {
    renderApp('/exercises?m=chest&m=biceps')
    expect(await screen.findByText('Bench Press')).toBeInTheDocument()
    expect(screen.getByText('Dumbbell Curl')).toBeInTheDocument()
    expect(screen.queryByText('Crunch')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Músculos/ })).toHaveTextContent('2')
  })

  it('filters from the sheet with a draft and "Mostrar N resultados"', async () => {
    const { user } = renderApp('/exercises')
    await user.click(await screen.findByRole('button', { name: /Equipo/ }))
    await user.click(screen.getByRole('button', { name: /Barra$/ }))
    await user.click(screen.getByRole('button', { name: 'Mostrar 2 resultados' }))
    expect(screen.getByTestId('url').textContent).toBe('/exercises?e=barbell')
    expect(screen.queryByText('Crunch')).not.toBeInTheDocument()
  })

  it('opening an exercise navigates to its detail and saves the scroll for going back', async () => {
    const { user } = renderApp('/exercises')
    await user.click(await screen.findByText('Crunch'))
    expect(screen.getByTestId('url').textContent).toBe('/exercises/Crunch')
    expect(sessionStorage.getItem('heviex.scroll.exercises')).not.toBeNull()
  })

  it('creating a custom exercise opens it and shows it marked', async () => {
    const { user } = renderApp('/exercises')
    await user.click(await screen.findByRole('button', { name: 'Crear ejercicio' }))
    expect(screen.getByRole('button', { name: 'Crear' })).toBeDisabled()
    await user.type(screen.getByPlaceholderText(/Press cerrado/), 'Press en máquina casera')
    await user.click(screen.getByRole('button', { name: /^Pecho$/ }))
    await user.click(screen.getByRole('button', { name: 'Crear' }))

    expect(await screen.findByRole('heading', { name: 'Press en máquina casera' })).toBeInTheDocument()
    expect(screen.getByText('Custom')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toMatch(/^\/exercises\/[0-9a-f-]{36}$/)
  })
})
