import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Plus } from 'lucide-react'
import CreateExerciseSheet from '@/features/exercises/components/CreateExerciseSheet'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import ExerciseSearch from '@/features/exercises/components/ExerciseSearch'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { useExercises } from '@/features/exercises/queries'
import { matchesFilters } from '@/features/exercises/search'
import { useAppNavigate } from '@/lib/navigation'
import { useRestoredList } from '@/lib/useRestoredList'
import { paths } from '@/routes'
import type { Exercise } from '@/types'

const ROW_HEIGHT = 77 // ExerciseRow height (also in contain-intrinsic-size)

export default function Exercises() {
  const exercises = useExercises()
  const nav = useAppNavigate()
  const list = useRestoredList('exercises', ROW_HEIGHT)
  // Search and filters in the URL: still there when coming back from the detail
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
          <ExerciseSearch
            exercises={exercises}
            value={filters}
            onChange={(next) => {
              if (next.q !== q) setParam('q', [next.q])
              if (next.muscles !== muscles) setParam('m', next.muscles)
              if (next.equipment !== equipment) setParam('e', next.equipment)
            }}
          />
        </PageHeader>
      }
    >
      {results.length === 0 && <p className="text-muted-foreground py-section text-small">Sin resultados.</p>}

      <ul className="divide-y">
        {results.slice(0, list.limit).map((e) => (
          // off-screen rows: the browser skips their layout and paint (long list, 887)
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
          open(e) // confirms by showing the newly created exercise
        }}
      />
    </Page>
  )
}
