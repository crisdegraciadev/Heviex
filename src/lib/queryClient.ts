import { QueryClient } from '@tanstack/react-query'

// Caché de datos de toda la app (TanStack Query). Los componentes nunca llaman a src/api/* directamente:
// usan los hooks de features/*/queries.ts, que cachean e invalidan tras cada cambio.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})
