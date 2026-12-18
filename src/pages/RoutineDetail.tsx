import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Ellipsis, Pencil, Play, Trash2 } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import OptionsSheet from '@/components/OptionsSheet'
import Page, { pageScroller } from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import { useExercises } from '@/features/exercises/queries'
import RoutineProgress from '@/features/routines/components/RoutineProgress'
import RoutineSets from '@/features/routines/components/RoutineSets'
import { workoutFromRoutine } from '@/features/routines/draft'
import { useDeleteRoutine, useRoutine } from '@/features/routines/queries'
import { getActiveWorkout, setActiveWorkout } from '@/features/workout/activeWorkout'
import { plural } from '@/lib/format'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'

export default function RoutineDetail() {
  const { id } = useParams()
  const { data: routine } = useRoutine(id)
  const exercises = useExercises()
  const nav = useAppNavigate()
  const remove = useDeleteRoutine()
  const [confirming, setConfirming] = useState(false)
  const [menu, setMenu] = useState(false)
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
      className="pb-section"
      header={
        <PageHeader
          onBack={() => nav.back(paths.workout)}
          title={routine.name}
          action={
            <Button variant="ghost" size="icon-lg" aria-label="Opciones de la rutina" onClick={() => setMenu(true)}>
              <Ellipsis className="size-5" />
            </Button>
          }
        />
      }
    >
      <Button
        size="lg"
        className="mt-group w-full"
        disabled={!routine.exercises.length}
        onClick={() => {
          // a workout already in progress is never overwritten: the button takes you back to it
          if (!getActiveWorkout()) setActiveWorkout(workoutFromRoutine(routine))
          nav.push(paths.activeWorkout)
        }}
      >
        <Play className="fill-current" /> Empezar entreno
      </Button>

      <h2 className="text-heading mt-section mb-group">Estadísticas</h2>
      <RoutineProgress routineId={routine.id} />

      {/* section title: bigger than the mono table headers so the hierarchy reads */}
      <h2 className="text-heading mt-section mb-group">Ejercicios</h2>
      {routine.exercises.length ? (
        <ul>
          {routine.exercises.map((re) => {
            const exercise = exercises.find((e) => e.id === re.exerciseId)
            return (
              <li key={re.id}>
                {exercise && (
                  // same row as the Exercises list, as a full-width bg-card strip; detail = working sets (no "A")
                  <ExerciseRow
                    exercise={exercise}
                    detail={plural(re.sets.filter((s) => !s.warmup).length, 'serie')}
                    chevron
                    className="bg-card -mx-gutter w-[calc(100%+2*var(--spacing-gutter))] border-y px-gutter py-row"
                    onClick={() => nav.push(paths.exercise(exercise.id))}
                  />
                )}
                <RoutineSets sets={re.sets} />
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground text-small">Esta rutina no tiene ejercicios. Edítala para añadirlos.</p>
      )}

      <OptionsSheet
        open={menu}
        onOpenChange={setMenu}
        title={routine.name}
        options={[
          { label: 'Editar rutina', icon: Pencil, onSelect: () => nav.push(paths.editRoutine(routine.id)) },
          { label: 'Eliminar rutina', icon: Trash2, destructive: true, onSelect: () => setConfirming(true) },
        ]}
      />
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
