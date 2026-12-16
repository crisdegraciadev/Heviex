import { describe, expect, it } from 'vitest'
import { matchesFilters, matchesQuery } from '@/features/exercises/search'
import { CATALOG } from '@/test/fixtures'

const [squat, bench, crunch] = CATALOG
const none = { q: '', muscles: [], equipment: [] }

describe('búsqueda de ejercicios', () => {
  it('busca por nombre o por músculo en español, sin tildes', () => {
    expect(matchesQuery(squat, 'squat')).toBe(true)
    expect(matchesQuery(squat, 'cuadriceps')).toBe(true)
    expect(matchesQuery(bench, 'cuadriceps')).toBe(false)
  })

  it('filtra por músculo principal y por equipamiento (combinables)', () => {
    expect(matchesFilters(bench, { ...none, muscles: ['chest'] })).toBe(true)
    expect(matchesFilters(squat, { ...none, muscles: ['chest'] })).toBe(false)
    expect(matchesFilters(crunch, { ...none, equipment: ['body only'] })).toBe(true)
    expect(matchesFilters(bench, { q: 'bench', muscles: ['chest'], equipment: ['dumbbell'] })).toBe(false)
  })
})
