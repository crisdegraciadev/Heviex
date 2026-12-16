import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render'

describe('página Ejercicios', () => {
  it('muestra el catálogo con el contador', async () => {
    renderApp('/ejercicios')
    expect(await screen.findByText('Barbell Squat')).toBeInTheDocument()
    expect(screen.getByText(/Biblioteca/).textContent).toBe('Biblioteca · 4 ejercicios')
  })

  it('busca y guarda la búsqueda en la URL; sin coincidencias avisa', async () => {
    const { user } = renderApp('/ejercicios')
    await user.type(await screen.findByPlaceholderText('Buscar ejercicio'), 'pecho')
    expect(screen.getByText('Bench Press')).toBeInTheDocument()
    expect(screen.queryByText('Barbell Squat')).not.toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios?q=pecho')

    await user.type(screen.getByPlaceholderText('Buscar ejercicio'), 'zzz')
    expect(screen.getByText('Sin resultados.')).toBeInTheDocument()
  })

  it('aplica filtros de la URL y marca el botón con el nº activo', async () => {
    renderApp('/ejercicios?m=chest&m=biceps')
    expect(await screen.findByText('Bench Press')).toBeInTheDocument()
    expect(screen.getByText('Dumbbell Curl')).toBeInTheDocument()
    expect(screen.queryByText('Crunch')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Músculos/ })).toHaveTextContent('2')
  })

  it('filtra desde la hoja con borrador y "Mostrar N resultados"', async () => {
    const { user } = renderApp('/ejercicios')
    await user.click(await screen.findByRole('button', { name: /Equipo/ }))
    await user.click(screen.getByRole('button', { name: /Barra$/ }))
    await user.click(screen.getByRole('button', { name: 'Mostrar 2 resultados' }))
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios?e=barbell')
    expect(screen.queryByText('Crunch')).not.toBeInTheDocument()
  })

  it('abrir un ejercicio navega a su detalle y guarda el scroll para volver', async () => {
    const { user } = renderApp('/ejercicios')
    await user.click(await screen.findByText('Crunch'))
    expect(screen.getByTestId('url').textContent).toBe('/ejercicios/Crunch')
    expect(sessionStorage.getItem('heviex.scroll.exercises')).not.toBeNull()
  })

  it('crear un ejercicio custom lo abre y aparece marcado', async () => {
    const { user } = renderApp('/ejercicios')
    await user.click(await screen.findByRole('button', { name: 'Crear ejercicio' }))
    expect(screen.getByRole('button', { name: 'Crear' })).toBeDisabled()
    await user.type(screen.getByPlaceholderText(/Press cerrado/), 'Press en máquina casera')
    await user.click(screen.getByRole('button', { name: /^Pecho$/ }))
    await user.click(screen.getByRole('button', { name: 'Crear' }))

    expect(await screen.findByRole('heading', { name: 'Press en máquina casera' })).toBeInTheDocument()
    expect(screen.getByText('Custom')).toBeInTheDocument()
    expect(screen.getByTestId('url').textContent).toMatch(/^\/ejercicios\/[0-9a-f-]{36}$/)
  })
})
