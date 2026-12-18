import { expect, it, vi } from 'vitest'
import { must } from '@/api/supabase'

it('must returns the data, or throws a Spanish message keeping the server error as cause', () => {
  expect(must({ data: [1], error: null })).toEqual([1])
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const error = { message: "Could not find the table 'public.routines'" }
  expect(() => must({ data: null, error })).toThrow(expect.objectContaining({ message: 'No se ha podido conectar con el servidor', cause: error }))
})

it('must maps known Postgres error codes to their Spanish message', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const unique = { message: 'duplicate key value violates unique constraint', code: '23505' }
  expect(() => must({ error: unique }, { '23505': 'Ya existe' })).toThrow('Ya existe')
  expect(() => must({ error: { ...unique, code: '42P01' } }, { '23505': 'Ya existe' })).toThrow('No se ha podido conectar con el servidor')
})
