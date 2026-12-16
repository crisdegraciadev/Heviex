import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router'
import { NavTransitionDone, navigateWithTransition } from '@/lib/navTransition'
import { Dumbbell, House, ListChecks, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import Home from '@/pages/Home'
import Workout from '@/pages/Workout'
import Exercises from '@/pages/Exercises'
import ExerciseDetail from '@/pages/ExerciseDetail'
import Profile from '@/pages/Profile'
import ActiveWorkout from '@/pages/ActiveWorkout'

const TABS = [
  { to: '/', label: 'Inicio', icon: House },
  { to: '/entrenamiento', label: 'Entreno', icon: Dumbbell },
  { to: '/ejercicios', label: 'Ejercicios', icon: ListChecks },
  { to: '/perfil', label: 'Perfil', icon: User },
]

// Barra de pestañas fija a todo el ancho; la activa lleva el acento y una píldora tenue tras el icono
function TabLayout() {
  const navigate = useNavigate()
  return (
    <>
      <main className="mx-auto max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom)+5rem)]">
        <Outlet />
      </main>
      {/* nombre propio en las transiciones: la barra no se anima con la página */}
      <nav className="bg-nav fixed inset-x-0 bottom-0 z-10 border-t [view-transition-name:tabbar] pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {TABS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'} // las subpáginas (p. ej. /ejercicios/:id) mantienen activa su pestaña
                onClick={(e) => {
                  e.preventDefault()
                  navigateWithTransition('tab', () => navigate(to))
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
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/entrenamiento" element={<Workout />} />
          <Route path="/ejercicios" element={<Exercises />} />
          <Route path="/ejercicios/:id" element={<ExerciseDetail />} />
          <Route path="/perfil" element={<Profile />} />
        </Route>
        {/* Pantalla completa, sin barra: el entreno en curso */}
        <Route path="/entrenamiento/activo" element={<ActiveWorkout />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NavTransitionDone />
    </BrowserRouter>
  )
}
