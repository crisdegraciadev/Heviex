import { QueryClient } from '@tanstack/react-query'

// App-wide data cache (TanStack Query). Components never call src/api/* directly:
// they use the hooks in features/*/queries.ts, which cache and invalidate after each change.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})
