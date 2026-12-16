import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { AppRoutes } from '@/App'

// Muestra la URL actual para poder comprobar navegaciones
function CurrentUrl() {
  const { pathname, search } = useLocation()
  return <output data-testid="url">{pathname + search}</output>
}

const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

/** Monta la app completa (rutas reales, caché nueva) en `route` */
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

/** Monta un componente suelto con caché y router */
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
