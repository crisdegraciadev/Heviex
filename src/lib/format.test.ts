import { describe, expect, it } from 'vitest'
import { formatDate, formatDuration, formatNumber, normalize, uid } from '@/lib/format'

describe('format', () => {
  it('uid generates distinct v4 UUIDs', () => {
    const a = uid()
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(uid()).not.toBe(a)
  })

  it('formatDuration: m:ss and h:mm:ss, never negative', () => {
    expect(formatDuration(65_000)).toBe('1:05')
    expect(formatDuration(3_725_000)).toBe('1:02:05')
    expect(formatDuration(-5)).toBe('0:00')
  })

  it('formatDate and formatNumber in Spanish', () => {
    expect(formatDate('2026-12-14T12:00:00Z')).toBe('14 dic 2026')
    expect(formatNumber(82.5)).toBe('82,5')
    expect(formatNumber(80)).toBe('80')
  })

  it('normalize strips accents and uppercase', () => {
    expect(normalize('Glúteos CUÁDRICEPS')).toBe('gluteos cuadriceps')
  })
})
