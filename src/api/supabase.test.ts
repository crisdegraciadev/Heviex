import { expect, it, vi } from 'vitest'
import { must } from '@/api/supabase'

it('must returns the data, or throws a Spanish message keeping the server error as cause', () => {
  expect(must({ data: [1], error: null })).toEqual([1])
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const error = { message: "Could not find the table 'public.routines'" }
  expect(() => must({ data: null, error })).toThrow(expect.objectContaining({ message: 'No se ha podido conectar con el servidor', cause: error }))
})
