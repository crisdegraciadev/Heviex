import { Suspense } from 'react'
import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/sonner'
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
import RoutineDetail from '@/pages/RoutineDetail'
import RoutineEdit from '@/pages/RoutineEdit'
import ActiveWorkout from '@/pages/ActiveWorkout'

const TABS = [
  { to: paths.home, label: 'Inicio', icon: House },
  { to: paths.workout, label: 'Entreno', icon: Dumbbell },
  { to: paths.exercises, label: 'Ejercicios', icon: ListChecks },
  { to: paths.profile, label: 'Perfil', icon: User },
]

// Full-width fixed tab bar; the active tab gets the accent and a faint pill behind the icon
function TabLayout() {
  const nav = useAppNavigate()
  return (
    // fixed screen: page on top (with its own scroll) and tab bar below, no position: fixed
    <div className="flex h-full flex-col">
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
      {/* own name in transitions: the bar doesn't animate with the page */}
      <nav className="bg-nav shrink-0 border-t [view-transition-name:tabbar] pt-row pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {TABS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === paths.home} // subpages (e.g. /exercises/:id) keep their tab active
                onClick={(e) => {
                  e.preventDefault()
                  nav.tab(to)
                }}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-stack py-1 font-mono text-micro uppercase',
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

// Routes without router or providers: tests mount them with MemoryRouter and their own cache (src/test/render.tsx)
export function AppRoutes() {
  return (
    <>
      <Toaster />
      {/* key data arrives preloaded (src/preload.ts): the fallback is almost never seen */}
      <Suspense fallback={null}>
        <Routes>
          <Route element={<TabLayout />}>
            <Route path={paths.home} element={<Home />} />
            <Route path={paths.workout} element={<Workout />} />
            <Route path={paths.newRoutine} element={<RoutineEdit />} />
            <Route path={paths.routinePattern} element={<RoutineDetail />} />
            <Route path={paths.editRoutinePattern} element={<RoutineEdit />} />
            <Route path={paths.exercises} element={<Exercises />} />
            <Route path={paths.exercisePattern} element={<ExerciseDetail />} />
            <Route path={paths.profile} element={<Profile />} />
          </Route>
          {/* Full screen, no bar: the workout in progress */}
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
        {/* basename: on GitHub Pages the app lives under /Heviex/ (vite.config.ts) */}
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
