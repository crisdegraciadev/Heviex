import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { AppRoutes } from '@/App'
import { toastMutationErrors } from '@/lib/queryClient'

// Shows the current URL so navigations can be checked
function CurrentUrl() {
  const { pathname, search } = useLocation()
  return <output data-testid="url">{pathname + search}</output>
}

const newClient = () =>
  new QueryClient({ mutationCache: toastMutationErrors(), defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

/** Mounts the full app (real routes, fresh cache) at `route` */
export function renderApp(route: string) {
  const client = newClient()
  const user = userEvent.setup()
  const result = render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
        <CurrentUrl />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return { ...result, user, client }
}

/** Mounts a single component with cache and router */
export function renderWithProviders(ui: ReactElement) {
  const client = newClient()
  const user = userEvent.setup()
  return {
    ...render(
      <QueryClientProvider client={client}>
        <MemoryRouter>{ui}</MemoryRouter>
      </QueryClientProvider>,
    ),
    user,
    client,
  }
}
