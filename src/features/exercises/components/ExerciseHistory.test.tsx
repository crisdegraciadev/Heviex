import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ExerciseHistory from '@/features/exercises/components/ExerciseHistory'
import { set, workout } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const seed = (...w: ReturnType<typeof workout>[]) => localStorage.setItem('heviex.workouts', JSON.stringify(w))

describe('ExerciseHistory', () => {
  it('shows the empty state without workouts', async () => {
    renderWithProviders(<ExerciseHistory exerciseId="Crunch" />)
    expect(await screen.findByText(/Aún no has hecho este ejercicio/)).toBeInTheDocument()
  })

  it('lists each workout (newest first) with its sets and highlights the best one', async () => {
    seed(
      workout('w1', '2026-12-01T10:00:00Z', [['Bench_Press', [set(60, 10), set(80, 6), set(80, 8)]]], 'Pecho A'),
      workout('w2', '2026-12-08T10:00:00Z', [['Bench_Press', [set(62.5, 10)]]], 'Pecho B'),
    )
    renderWithProviders(<ExerciseHistory exerciseId="Bench_Press" />)

    const items = await screen.findAllByRole('listitem')
    expect(items.map((li) => within(li).getByRole('heading').textContent)).toEqual(['Pecho B', 'Pecho A'])
    expect(within(items[0]).getByText('62,5')).toBeInTheDocument()

    // best set: most weight and, at equal weight, most reps → 80 × 8 (third)
    const best = within(items[1]).getByText('8').parentElement!
    expect(best).toHaveClass('text-primary')
    expect(within(items[1]).getByText('6').parentElement).not.toHaveClass('text-primary')
  })
})
