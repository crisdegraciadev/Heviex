import { describe, expect, it } from 'vitest'
import { matchesFilters, matchesQuery } from '@/features/exercises/search'
import { CATALOG } from '@/test/fixtures'

const [squat, bench, crunch] = CATALOG
const none = { q: '', muscles: [], equipment: [] }

describe('exercise search', () => {
  it('searches by name or by Spanish muscle name, ignoring accents', () => {
    expect(matchesQuery(squat, 'squat')).toBe(true)
    expect(matchesQuery(squat, 'cuadriceps')).toBe(true)
    expect(matchesQuery(bench, 'cuadriceps')).toBe(false)
  })

  it('filters by primary muscle and by equipment (combinable)', () => {
    expect(matchesFilters(bench, { ...none, muscles: ['chest'] })).toBe(true)
    expect(matchesFilters(squat, { ...none, muscles: ['chest'] })).toBe(false)
    expect(matchesFilters(crunch, { ...none, equipment: ['body only'] })).toBe(true)
    expect(matchesFilters(bench, { q: 'bench', muscles: ['chest'], equipment: ['dumbbell'] })).toBe(false)
  })
})
