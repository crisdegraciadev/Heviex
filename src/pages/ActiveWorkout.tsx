import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { Plus } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ExercisePickerSheet from '@/features/routines/components/ExercisePickerSheet'
import { setActiveWorkout, useActiveWorkout } from '@/features/workout/activeWorkout'
import ExerciseBlock from '@/features/workout/components/ExerciseBlock'
import { useSaveWorkout } from '@/features/workout/queries'
import { formatDuration, plural, uid, volume } from '@/lib/format'
import { useAppNavigate } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { paths } from '@/routes'
import type { Workout, WorkoutExercise, WorkoutSet } from '@/types'

const REST_SECONDS = 90

// Times are derived from timestamps, not counters: iOS freezes timers in the background.
function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function ActiveWorkout() {
  const workout = useActiveWorkout()
  const nav = useAppNavigate()
  const now = useNow()
  const saveWorkout = useSaveWorkout()
  // ponytail: rest is not persisted; it's lost when leaving the screen. Store it if it gets annoying.
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)

  // without a workout (finished, discarded or never started) → home
  if (!workout) return <Navigate to={paths.home} replace />

  const update = (fn: (w: Workout) => Workout) => setActiveWorkout(fn)
  const updateExercise = (id: string, fn: (e: WorkoutExercise) => WorkoutExercise | null) =>
    update((w) => ({ ...w, exercises: w.exercises.flatMap((e) => (e.id === id ? (fn(e) ?? []) : e)) }))

  function addExercise(exerciseId: string) {
    update((w) => ({
      ...w,
      exercises: [...w.exercises, { id: uid(), exerciseId, sets: [{ id: uid(), weight: null, reps: null, done: false }] }],
    }))
    setPickerOpen(false)
  }

  function toggleSet(exId: string, set: WorkoutSet) {
    updateExercise(exId, (e) => ({ ...e, sets: e.sets.map((s) => (s.id === set.id ? { ...s, done: !s.done } : s)) }))
    if (!set.done) setRestEndsAt(Date.now() + REST_SECONDS * 1000)
  }

  const doneSets = workout.exercises.flatMap((e) => e.sets).filter((s) => s.done).length
  const restLeft = restEndsAt && restEndsAt > now ? restEndsAt - now : null

  // only the done sets are saved; clearing the active workout sends the screen home
  async function finish() {
    const exercises = workout!.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0)
    await saveWorkout.mutateAsync({ ...workout!, exercises, finishedAt: new Date().toISOString() })
    setActiveWorkout(null)
  }

  return (
    <Page
      header={
        <PageHeader
          title="Entreno en curso"
          eyebrow={<span className="tabular-nums">{formatDuration(now - Date.parse(workout.startedAt))}</span>}
          onBack={() => nav.back(paths.home)}
          action={
            <Button size="lg" onClick={() => setFinishOpen(true)}>
              Terminar
            </Button>
          }
        >
          <div className="space-y-stack">
            <Input
              aria-label="Nombre del entreno"
              className="text-heading"
              value={workout.name}
              onChange={(e) => update((w) => ({ ...w, name: e.target.value }))}
            />
            <p className="text-muted-foreground font-mono text-label uppercase">
              Volumen {volume(workout).toLocaleString('es-ES')} kg · {plural(doneSets, 'serie')}
            </p>
          </div>
        </PageHeader>
      }
    >
      {/* min-h-full: the sticky rest bar below always starts off screen, so it sticks to the bottom edge */}
      <div
        className={cn(
          'min-h-full space-y-block pt-section',
          restLeft ? 'pb-section' : 'pb-[calc(env(safe-area-inset-bottom)+var(--spacing-section))]',
        )}
      >
        {workout.exercises.map((ex) => (
          <ExerciseBlock key={ex.id} value={ex} onChange={(fn) => updateExercise(ex.id, fn)} onToggle={(s) => toggleSet(ex.id, s)} />
        ))}
        <Button size="lg" variant="tint" className="w-full" onClick={() => setPickerOpen(true)}>
          <Plus /> Añadir ejercicio
        </Button>
      </div>

      {restLeft && (
        <div className="bg-card sticky bottom-0 -mx-gutter flex items-center justify-between gap-row border-t px-gutter pt-group pb-[max(env(safe-area-inset-bottom),0.75rem)]">
          <Button size="lg" variant="secondary" onClick={() => setRestEndsAt((t) => t! - 15_000)}>
            −15
          </Button>
          <div className="text-center">
            <p className="text-muted-foreground font-mono text-label uppercase">Descanso</p>
            <p className="font-mono text-title tabular-nums">{formatDuration(restLeft)}</p>
          </div>
          <Button size="lg" variant="secondary" onClick={() => setRestEndsAt((t) => t! + 15_000)}>
            +15
          </Button>
          <Button size="lg" onClick={() => setRestEndsAt(null)}>
            Saltar
          </Button>
        </div>
      )}

      <ExercisePickerSheet open={pickerOpen} onOpenChange={setPickerOpen} onPick={addExercise} />

      <BottomSheet
        open={finishOpen}
        onOpenChange={setFinishOpen}
        title="¿Terminar entreno?"
        footer={
          <>
            <Button size="lg" variant="destructive" className="flex-1" onClick={() => setActiveWorkout(null)}>
              Descartar entreno
            </Button>
            <Button size="lg" className="flex-1" disabled={!doneSets || saveWorkout.isPending} onClick={finish}>
              Guardar
            </Button>
          </>
        }
      >
        <p className="text-muted-foreground text-small">
          {doneSets ? 'Se guardarán solo las series completadas.' : 'No hay series completadas: no hay nada que guardar.'}
        </p>
      </BottomSheet>
    </Page>
  )
}
