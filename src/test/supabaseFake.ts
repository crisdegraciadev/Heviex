// In-memory Supabase for the backend-mode tests. Only what src/api uses:
// from().select().eq().order(), insert, upsert (by id), delete().eq() and anonymous session.
// Usage: vi.mock('@/api/supabase', async (orig) => ({ ...(await orig()), db: (await import('@/test/supabaseFake')).fakeDb }))
type Row = Record<string, unknown>
type Session = { user: { id: string } } | null

export const tables: Record<string, Row[]> = {}
let session: Session = null
let seq = 0
const ok = <T>(data: T) => ({ data, error: null })

export function resetFake() {
  for (const k in tables) delete tables[k]
  session = null
}

function query(name: string, op: 'select' | 'write' | 'delete', payload?: Row | Row[]) {
  const t = (tables[name] ??= [])
  const filters: [string, unknown][] = []
  let order: [string, boolean] | undefined
  const match = (r: Row) => filters.every(([c, v]) => r[c] === v)
  const run = () => {
    if (op === 'select') {
      const rows = t.filter(match)
      if (order) {
        const [c, asc] = order
        rows.sort((a, b) => String(a[c]).localeCompare(String(b[c])) * (asc ? 1 : -1))
      }
      return ok(rows)
    }
    if (op === 'delete') {
      for (let i = t.length - 1; i >= 0; i--) if (match(t[i])) t.splice(i, 1)
      return ok(null)
    }
    for (const r of [payload!].flat()) {
      const i = t.findIndex((x) => x.id === r.id)
      if (i >= 0) t[i] = { ...t[i], ...r }
      else t.push({ created_at: String(++seq).padStart(6, '0'), ...r })
    }
    return ok(null)
  }
  const q = {
    eq: (c: string, v: unknown) => (filters.push([c, v]), q),
    order: (c: string, { ascending }: { ascending: boolean }) => ((order = [c, ascending]), q),
    then: <R>(resolve: (v: ReturnType<typeof run>) => R, reject?: (e: unknown) => R) => Promise.resolve().then(run).then(resolve, reject),
  }
  return q
}

export const fakeDb = {
  from: (name: string) => ({
    select: () => query(name, 'select'),
    insert: (rows: Row | Row[]) => query(name, 'write', rows),
    upsert: (rows: Row | Row[]) => query(name, 'write', rows),
    delete: () => query(name, 'delete'),
  }),
  auth: {
    getSession: async () => ok({ session }),
    signInAnonymously: async () => ((session = { user: { id: `anon-${++seq}` } }), ok({ session })),
  },
}
