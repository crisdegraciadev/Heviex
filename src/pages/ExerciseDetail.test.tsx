import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render'

describe('detalle de ejercicio', () => {
  it('abre en Resumen con músculos principales y secundarios', async () => {
    renderApp('/ejercicios/Barbell_Squat')
    expect(await screen.findByRole('heading', { name: 'Barbell Squat' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Resumen' })).toHaveAttribute('data-state', 'active')
    expect(screen.getByText('Cuádriceps')).toBeInTheDocument()
    expect(screen.getByText('Glúteos, Isquios')).toBeInTheDocument()
  })

  it('sin músculos secundarios no muestra esa línea', async () => {
    renderApp('/ejercicios/Crunch')
    await screen.findByRole('heading', { name: 'Crunch' })
    expect(screen.queryByText('Secundarios')).not.toBeInTheDocument()
  })

  it('cambia de pestaña y la guarda en la URL', async () => {
    const { user } = renderApp('/ejercicios/Barbell_Squat')
    await user.click(await screen.findByRole('tab', { name: 'Indicaciones' }))
    expect(screen.getByText('Baja.')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios/Barbell_Squat?tab=indicaciones')
  })

  it('volver lleva al catálogo si se entró directo', async () => {
    const { user } = renderApp('/ejercicios/Crunch')
    await user.click(await screen.findByRole('button', { name: 'Volver' }))
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios')
  })

  it('un id que no existe redirige al catálogo', async () => {
    renderApp('/ejercicios/no-existe')
    expect(await screen.findByText('Barbell Squat')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios')
  })
})
