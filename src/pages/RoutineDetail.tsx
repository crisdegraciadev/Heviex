import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Pencil } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import Page, { pageScroller } from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { useExercises } from '@/features/exercises/queries'
import RoutineSets from '@/features/routines/components/RoutineSets'
import { useDeleteRoutine, useRoutine } from '@/features/routines/queries'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'

export default function RoutineDetail() {
  const { id } = useParams()
  const { data: routine } = useRoutine(id)
  const exercises = useExercises()
  const nav = useAppNavigate()
  const remove = useDeleteRoutine()
  const [confirming, setConfirming] = useState(false)
  // braces on purpose: scrollTo returns a promise in recent Chrome and React would take it as the cleanup
  useEffect(() => {
    pageScroller()?.scrollTo(0, 0)
  }, [id])

  if (routine === undefined) return null
  if (routine === null) return <Navigate to={paths.workout} replace />

  const deleteRoutine = () =>
    remove.mutate(routine.id, {
      onSuccess: () => {
        setConfirming(false)
        nav.back(paths.workout)
      },
    })

  return (
    <Page
      header={
        <PageHeader
          onBack={() => nav.back(paths.workout)}
          title={routine.name}
          action={
            <Button variant="ghost" size="icon-lg" aria-label="Editar rutina" onClick={() => nav.push(paths.editRoutine(routine.id))}>
              <Pencil className="size-5" />
            </Button>
          }
        />
      }
    >
      {routine.exercises.length ? (
        <ul className="space-y-block pt-section">
          {routine.exercises.map((re) => {
            const exercise = exercises.find((e) => e.id === re.exerciseId)
            return (
              <li key={re.id}>
                {exercise && (
                  <button
                    type="button"
                    className="mb-group flex w-full items-center gap-group text-left"
                    onClick={() => nav.push(paths.exercise(exercise.id))}
                  >
                    <ExerciseThumb exercise={exercise} />
                    <span className="text-heading min-w-0 truncate">{exercise.name}</span>
                  </button>
                )}
                <RoutineSets sets={re.sets} />
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground pt-section text-small">Esta rutina no tiene ejercicios. Edítala para añadirlos.</p>
      )}

      <Button variant="ghost" size="lg" className="text-destructive mt-section mb-section w-full" onClick={() => setConfirming(true)}>
        Eliminar rutina
      </Button>
      <BottomSheet
        open={confirming}
        onOpenChange={setConfirming}
        title="¿Eliminar rutina?"
        footer={
          <>
            <Button size="lg" variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
            <Button size="lg" variant="destructive" className="flex-1" disabled={remove.isPending} onClick={deleteRoutine}>
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-muted-foreground text-small">Se eliminará «{routine.name}». Tus entrenos ya hechos no se borran.</p>
      </BottomSheet>
    </Page>
  )
}
