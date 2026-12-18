import { createClient } from '@supabase/supabase-js'

// Supabase client. Without env vars (tests, e2e, dev without .env.local) it is null and src/api/*
// uses local storage: the same app works without a backend.
// The publishable key is public on purpose; what protects the data is RLS (supabase/migrations).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const db = url && key ? createClient(url, key) : null

/** Returns the data of a Supabase response or throws its error. `messages`: Spanish message per Postgres error code */
export function must<T>(
  { data, error }: { data?: T | null; error: { message: string; code?: string } | null },
  messages: Record<string, string> = {},
): T {
  // the server's message is technical and in English: the user sees a Spanish one, the original goes to the console
  if (error) {
    console.error(error)
    throw new Error((error.code && messages[error.code]) || 'No se ha podido conectar con el servidor', { cause: error })
  }
  return data as T // without error Supabase always returns data (null only on writes, which don't use it)
}
