import { Plus } from 'lucide-react'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import SectionLabel from '@/components/SectionLabel'
import { Button } from '@/components/ui/button'
import RoutineRow from '@/features/routines/components/RoutineRow'
import { useRoutines } from '@/features/routines/queries'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'

// "Entreno" tab: my routines and the button to create one
export default function Workout() {
  const { data: routines } = useRoutines()
  const nav = useAppNavigate()
  const create = () => nav.push(paths.newRoutine)
  return (
    <Page
      header={
        <PageHeader
          title="Entrenamiento"
          action={
            <Button variant="tint" size="icon-lg" aria-label="Crear rutina" onClick={create}>
              <Plus className="size-[22px]" />
            </Button>
          }
        />
      }
    >
      {routines && (
        <section className="pt-section pb-section">
          <SectionLabel>Mis rutinas · {routines.length}</SectionLabel>
          {routines.length ? (
            <ul className="border-t">
              {routines.map((r) => (
                <li key={r.id}>
                  <RoutineRow routine={r} onClick={() => nav.push(paths.routine(r.id))} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-group">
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
