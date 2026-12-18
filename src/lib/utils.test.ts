import { expect, it } from 'vitest'
import { cn } from '@/lib/utils'

it('cn merges the named type and spacing scales like built-in values', () => {
  expect(cn('pb-section', 'pb-0')).toBe('pb-0')
  expect(cn('gap-2', 'gap-row')).toBe('gap-row')
  expect(cn('px-gutter text-label', 'text-primary')).toBe('px-gutter text-label text-primary')
})
