import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Plus } from 'lucide-react'
import CreateExerciseSheet from '@/features/exercises/components/CreateExerciseSheet'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import FilterSheet from '@/components/FilterSheet'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import SearchInput from '@/components/SearchInput'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/features/exercises/components/exerciseOptions'
import { Button } from '@/components/ui/button'
import { useExercises } from '@/features/exercises/queries'
import { matchesFilters, type ExerciseFilters } from '@/features/exercises/search'
import { useAppNavigate } from '@/lib/navigation'
import { useRestoredList } from '@/lib/useRestoredList'
import { paths } from '@/routes'
import type { Exercise } from '@/types'

const ROW_HEIGHT = 77 // alto de ExerciseRow (también en contain-intrinsic-size)

export default function Exercises() {
  const exercises = useExercises()
  const nav = useAppNavigate()
  const list = useRestoredList('exercises', ROW_HEIGHT)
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

  const open = (e: Exercise) => {
    list.saveScroll()
    nav.push(paths.exercise(e.id))
  }

  const filters = { q, muscles, equipment }
  const count = (f: ExerciseFilters) => exercises.filter((e) => matchesFilters(e, f)).length
  const results = exercises.filter((e) => matchesFilters(e, filters))

  return (
    <Page
      header={
        <PageHeader
          title="Ejercicios"
          eyebrow={
            <>
              Biblioteca · <span className="text-primary">{exercises.length}</span> ejercicios
            </>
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
      }
    >
      {results.length === 0 && <p className="text-muted-foreground py-4 text-small">Sin resultados.</p>}

      <ul className="border-t">
        {results.slice(0, list.limit).map((e) => (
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
    </Page>
  )
}
