// The mock's only access to localStorage. With Supabase it goes away along with the rest of src/api/*.
export const readJson = <T>(key: string, fallback: T): T => JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
export const writeJson = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))
