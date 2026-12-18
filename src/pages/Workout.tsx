import { Plus } from 'lucide-react'
import { useSearchParams } from 'react-router'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import SearchInput from '@/components/SearchInput'
import { Button } from '@/components/ui/button'
import RoutineRow from '@/features/routines/components/RoutineRow'
import { useRoutines } from '@/features/routines/queries'
import { normalize } from '@/lib/format'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'

// "Entreno" tab: my routines and the button to create one
export default function Workout() {
  const { data: routines } = useRoutines()
  const nav = useAppNavigate()
  const create = () => nav.push(paths.newRoutine)
  // search by name, in the URL like Exercises so it survives opening a routine and coming back
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const results = routines?.filter((r) => normalize(r.name).includes(normalize(q)))
  return (
    <Page
      header={
        <PageHeader
          title="Entrenamiento"
          // same header pattern as Exercises: section · count in the accent
          eyebrow={
            <>
              Mis rutinas · <span className="text-primary">{routines?.length ?? 0}</span> {routines?.length === 1 ? 'rutina' : 'rutinas'}
            </>
          }
          action={
            <Button variant="tint" size="icon-lg" aria-label="Crear rutina" onClick={create}>
              <Plus className="size-[22px]" />
            </Button>
          }
        >
          <SearchInput
            aria-label="Buscar rutina"
            placeholder="Buscar rutina"
            value={q}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
          />
        </PageHeader>
      }
    >
      {routines && results && (
        <section className="pb-section">
          {routines.length && !results.length ? (
            <p className="text-muted-foreground py-section text-small">Sin resultados.</p>
          ) : routines.length ? (
            <ul className="border-t">
              {results.map((r) => (
                <li key={r.id}>
                  <RoutineRow routine={r} onClick={() => nav.push(paths.routine(r.id))} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-group pt-section">
              <p className="text-muted-foreground text-small">Aún no tienes rutinas. Crea una con los ejercicios que sueles hacer.</p>
              <Button variant="tint" size="lg" className="w-full" onClick={create}>
                <Plus /> Crear rutina
              </Button>
            </div>
          )}
        </section>
      )}
    </Page>
  )
}
