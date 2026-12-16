import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { navigateWithTransition } from '@/lib/navTransition'
import { Plus } from 'lucide-react'
import CreateExerciseSheet from '@/components/CreateExerciseSheet'
import ExerciseRow from '@/components/ExerciseRow'
import FilterSheet from '@/components/FilterSheet'
import PageHeader from '@/components/PageHeader'
import SearchInput from '@/components/SearchInput'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/components/exerciseOptions'
import { Button } from '@/components/ui/button'
import { matchesQuery, useExercises } from '@/exercises'
import type { Exercise } from '@/types'

type Filters = { q: string; muscles: string[]; equipment: string[] }

const matches = (e: Exercise, f: Filters) =>
  (f.muscles.length === 0 || e.primaryMuscles.some((m) => f.muscles.includes(m))) &&
  (f.equipment.length === 0 || (e.equipment !== null && f.equipment.includes(e.equipment))) &&
  matchesQuery(e, f.q)

const SCROLL_KEY = 'heviex.exercisesScroll'
const ROW_HEIGHT = 77 // alto de ExerciseRow (también en contain-intrinsic-size)
// ponytail: montar 887 filas cuesta ~300 ms en móvil; se pintan primero las visibles y el resto tras la animación.
// Si la lista crece mucho más, virtualizar.
const REST_DELAY = 350

export default function Exercises() {
  const exercises = useExercises()
  const navigate = useNavigate()
  // Búsqueda y filtros en la URL: al volver del detalle siguen ahí
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const muscles = params.getAll('m')
  const equipment = params.getAll('e')
  const setParam = (key: string, values: string[]) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete(key)
        values.filter(Boolean).forEach((v) => next.append(key, v))
        return next
      },
      { replace: true },
    )
  const [creating, setCreating] = useState(false)

  // Filas del primer render: las que caben hasta la posición guardada (al volver) o la primera pantalla
  const [limit, setLimit] = useState(() => Math.ceil((Number(sessionStorage.getItem(SCROLL_KEY) ?? 0) + innerHeight) / ROW_HEIGHT) + 5)
  useEffect(() => {
    const t = setTimeout(() => setLimit(Infinity), REST_DELAY)
    return () => clearTimeout(t)
  }, [])

  // Al volver del detalle, recuperar la posición de la lista (cuando ya está pintada)
  useEffect(() => {
    const y = exercises && sessionStorage.getItem(SCROLL_KEY)
    if (!y) return
    sessionStorage.removeItem(SCROLL_KEY)
    window.scrollTo(0, Number(y))
  }, [exercises])

  const open = (e: Exercise) => {
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY))
    navigateWithTransition('forward', () => navigate(`/ejercicios/${encodeURIComponent(e.id)}`))
  }

  const filters = { q, muscles, equipment }
  const count = (f: Filters) => (exercises ?? []).filter((e) => matches(e, f)).length
  const results = (exercises ?? []).filter((e) => matches(e, filters))

  return (
    <div>
      <PageHeader
        title="Ejercicios"
        eyebrow={
          exercises && (
            <>
              Biblioteca · <span className="text-primary">{exercises.length}</span> ejercicios
            </>
          )
        }
        action={
          <Button variant="tint" size="icon-lg" aria-label="Crear ejercicio" onClick={() => setCreating(true)}>
            <Plus className="size-[22px]" />
          </Button>
        }
      >
        <SearchInput placeholder="Buscar ejercicio" value={q} onChange={(e) => setParam('q', [e.target.value])} />
        <div className="grid grid-cols-2 gap-2.5">
          <FilterSheet
            title="Equipamiento"
            label="Equipo"
            groups={EQUIPMENT_OPTION_GROUPS}
            value={equipment}
            onChange={(v) => setParam('e', v)}
            countFor={(draft) => count({ ...filters, equipment: draft })}
          />
          <FilterSheet
            title="Grupo muscular"
            label="Músculos"
            groups={MUSCLE_OPTION_GROUPS}
            value={muscles}
            onChange={(v) => setParam('m', v)}
            countFor={(draft) => count({ ...filters, muscles: draft })}
          />
        </div>
      </PageHeader>

      {!exercises && <p className="text-muted-foreground py-4 text-small">Cargando…</p>}
      {exercises && results.length === 0 && <p className="text-muted-foreground py-4 text-small">Sin resultados.</p>}

      {/* ponytail: ~900 filas sin virtualizar, con imágenes lazy; virtualizar si va lento en el iPhone */}
      <ul className="border-t">
        {results.slice(0, limit).map((e) => (
          // filas fuera de pantalla: el navegador se salta su maquetación y pintado (lista larga, 887)
          <li key={e.id} className="[contain-intrinsic-size:auto_77px] [content-visibility:auto]">
            <ExerciseRow exercise={e} onClick={() => open(e)} />
          </li>
        ))}
      </ul>

      <CreateExerciseSheet
        open={creating}
        onOpenChange={setCreating}
        onCreated={(e) => {
          setCreating(false)
          open(e) // confirma mostrando el ejercicio recién creado
        }}
      />
    </div>
  )
}
