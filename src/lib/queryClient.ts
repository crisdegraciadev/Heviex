import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

// App-wide data cache (TanStack Query). Components never call src/api/* directly:
// they use the hooks in features/*/queries.ts, which cache and invalidate after each change.
// Any failed mutation (save, delete…) shows its error as a toast, so pages don't render errors inline.
export const toastMutationErrors = () =>
  new MutationCache({
    onError: (e) => {
      toast.error(e.message)
    },
  })

export const queryClient = new QueryClient({
  mutationCache: toastMutationErrors(),
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
  },
})
