// Único acceso a localStorage del mock. Con Supabase desaparece junto con el resto de src/api/*.
export const readJson = <T>(key: string, fallback: T): T => JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
export const writeJson = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))
