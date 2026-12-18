import { createClient } from '@supabase/supabase-js'

// Supabase client. Without env vars (tests, e2e, dev without .env.local) it is null and src/api/*
// uses local storage: the same app works without a backend.
// The publishable key is public on purpose; what protects the data is RLS (supabase/migrations).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const db = url && key ? createClient(url, key) : null

/** Returns the data of a Supabase response or throws its error */
export function must<T>({ data, error }: { data?: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message)
  return data as T // without error Supabase always returns data (null only on writes, which don't use it)
}
