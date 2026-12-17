import { Suspense } from 'react'
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Dumbbell, House, ListChecks, User } from 'lucide-react'
import ErrorBoundary from '@/components/ErrorBoundary'
import { NavTransitionDone, useAppNavigate } from '@/lib/navigation'
import { queryClient } from '@/lib/queryClient'
import { cn } from '@/lib/utils'
import { paths } from '@/routes'
import Home from '@/pages/Home'
import Workout from '@/pages/Workout'
import Exercises from '@/pages/Exercises'
import ExerciseDetail from '@/pages/ExerciseDetail'
import Profile from '@/pages/Profile'
import ActiveWorkout from '@/pages/ActiveWorkout'

const TABS = [
  { to: paths.home, label: 'Inicio', icon: House },
  { to: paths.workout, label: 'Entreno', icon: Dumbbell },
  { to: paths.exercises, label: 'Ejercicios', icon: ListChecks },
  { to: paths.profile, label: 'Perfil', icon: User },
]

// Barra de pestañas fija a todo el ancho; la activa lleva el acento y una píldora tenue tras el icono
function TabLayout() {
  const nav = useAppNavigate()
  return (
    // pantalla fija: página arriba (con su propio scroll) y barra de pestañas abajo, sin position: fixed
    <div className="flex h-full flex-col">
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
      {/* nombre propio en las transiciones: la barra no se anima con la página */}
      <nav className="bg-nav shrink-0 border-t [view-transition-name:tabbar] pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {TABS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === paths.home} // las subpáginas (p. ej. /ejercicios/:id) mantienen activa su pestaña
                onClick={(e) => {
                  e.preventDefault()
                  nav.tab(to)
                }}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-1 font-mono text-micro uppercase',
                    isActive ? 'text-primary font-bold' : 'text-muted-foreground font-medium',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('flex h-[30px] w-[52px] items-center justify-center rounded-md', isActive && 'bg-primary/15')}>
                      <Icon className="size-[22px]" strokeWidth={1.8} />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

// Rutas sin router ni proveedores: los tests las montan con MemoryRouter y su propia caché (src/test/render.tsx)
export function AppRoutes() {
  return (
    <>
      {/* los datos clave llegan precargados (src/preload.ts): el fallback casi nunca se ve */}
      <Suspense fallback={null}>
        <Routes>
          <Route element={<TabLayout />}>
            <Route path={paths.home} element={<Home />} />
            <Route path={paths.workout} element={<Workout />} />
            <Route path={paths.exercises} element={<Exercises />} />
            <Route path={paths.exercisePattern} element={<ExerciseDetail />} />
            <Route path={paths.profile} element={<Profile />} />
          </Route>
          {/* Pantalla completa, sin barra: el entreno en curso */}
          <Route path={paths.activeWorkout} element={<ActiveWorkout />} />
          <Route path="*" element={<Navigate to={paths.home} replace />} />
        </Routes>
      </Suspense>
      <NavTransitionDone />
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {/* basename: en GitHub Pages la app vive en /Heviex/ (vite.config.ts) */}
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
