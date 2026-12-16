import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Check, ChevronLeft, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import SearchInput from '@/components/SearchInput'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import BottomSheet from '@/components/BottomSheet'
import { setActiveWorkout, useActiveWorkout } from '@/features/workout/activeWorkout'
import { useExercises } from '@/features/exercises/queries'
import { matchesQuery } from '@/features/exercises/search'
import { useSaveWorkout } from '@/features/workout/queries'
import { paths } from '@/routes'
import { formatDuration, uid, volume } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Exercise, Workout, WorkoutExercise, WorkoutSet } from '@/types'

const REST_SECONDS = 90

// Los tiempos se derivan de timestamps, no de contadores: iOS congela los timers en segundo plano.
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
  const navigate = useNavigate()
  const now = useNow()
  const exercises = useExercises()
  const saveWorkout = useSaveWorkout()
  // ponytail: el descanso no se persiste; se pierde al salir de la pantalla. Guardarlo en el store si molesta.
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)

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

  async function finish() {
    const exercises = workout!.exercises
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length > 0)
    await saveWorkout.mutateAsync({ ...workout!, exercises, finishedAt: new Date().toISOString() })
    setActiveWorkout(null)
    navigate(paths.home)
  }

  return (
    <div className="mx-auto max-w-lg">
      <header className="bg-background/95 sticky top-0 z-10 border-b px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3 backdrop-blur">
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate(paths.home)} aria-label="Volver">
            <ChevronLeft />
          </Button>
          <span className="font-mono text-sm tabular-nums">{formatDuration(now - Date.parse(workout.startedAt))}</span>
          <Button size="sm" onClick={() => setFinishOpen(true)}>
            Terminar
          </Button>
        </div>
        <input
          className="mt-2 w-full bg-transparent text-xl font-bold outline-none"
          value={workout.name}
          onChange={(e) => update((w) => ({ ...w, name: e.target.value }))}
        />
        <div className="text-muted-foreground flex gap-4 text-xs">
          <span>Volumen {volume(workout).toLocaleString('es-ES')} kg</span>
          <span>Series {doneSets}</span>
        </div>
      </header>

      <main className="space-y-6 px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+6rem)]">
        {workout.exercises.map((ex) => (
          <ExerciseBlock
            key={ex.id}
            ex={ex}
            name={exercises.find((e) => e.id === ex.exerciseId)?.name ?? ''}
            onChange={(fn) => updateExercise(ex.id, fn)}
            onToggle={(s) => toggleSet(ex.id, s)}
          />
        ))}

        <Button className="w-full" variant="secondary" onClick={() => setPickerOpen(true)}>
          <Plus /> Añadir ejercicio
        </Button>
        <Button
          className="w-full"
          variant="ghost"
          onClick={() => setFinishOpen(true)}
        >
          Terminar o descartar entreno
        </Button>
      </main>

      {restLeft && (
        <div className="bg-card fixed inset-x-0 bottom-0 z-10 border-t px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
            <Button variant="secondary" size="sm" onClick={() => setRestEndsAt((t) => t! - 15_000)}>
              −15
            </Button>
            <div className="text-center">
              <div className="text-muted-foreground text-xs">Descanso</div>
              <div className="font-mono text-2xl font-semibold tabular-nums">{formatDuration(restLeft)}</div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setRestEndsAt((t) => t! + 15_000)}>
              +15
            </Button>
            <Button size="sm" onClick={() => setRestEndsAt(null)}>
              Saltar
            </Button>
          </div>
        </div>
      )}

      <ExercisePicker exercises={exercises} open={pickerOpen} onOpenChange={setPickerOpen} onPick={addExercise} />

      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Terminar entreno?</DialogTitle>
            <DialogDescription>
              {doneSets
                ? 'Se guardarán solo las series completadas.'
                : 'No hay series completadas: no hay nada que guardar.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={finish} disabled={!doneSets}>
              Guardar
            </Button>
            <Button variant="destructive" onClick={() => setActiveWorkout(null)}>
              Descartar entreno
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ExerciseBlock({
  ex,
  name,
  onChange,
  onToggle,
}: {
  ex: WorkoutExercise
  name: string
  onChange: (fn: (e: WorkoutExercise) => WorkoutExercise | null) => void
  onToggle: (s: WorkoutSet) => void
}) {
  const setField = (id: string, patch: Partial<WorkoutSet>) =>
    onChange((e) => ({ ...e, sets: e.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-primary font-semibold">{name}</h2>
        <Button variant="ghost" size="icon-sm" onClick={() => onChange(() => null)} aria-label="Quitar ejercicio">
          <Trash2 />
        </Button>
      </div>

      <div className="text-muted-foreground grid grid-cols-[2rem_1fr_1fr_2.5rem_2rem] gap-2 px-1 text-xs font-medium">
        <span>SERIE</span>
        <span className="text-center">KG</span>
        <span className="text-center">REPS</span>
        <span />
        <span />
      </div>

      {ex.sets.map((s, i) => (
        <div
          key={s.id}
          className={cn(
            'grid grid-cols-[2rem_1fr_1fr_2.5rem_2rem] items-center gap-2 rounded-md px-1 py-1',
            s.done && 'bg-green-500/15',
          )}
        >
          <span className="text-center text-sm font-medium">{i + 1}</span>
          <NumberInput value={s.weight} decimal onValue={(weight) => setField(s.id, { weight })} />
          <NumberInput value={s.reps} onValue={(reps) => setField(s.id, { reps })} />
          <Button
            size="icon"
            variant={s.done ? 'default' : 'secondary'}
            className={cn(s.done && 'bg-green-600 hover:bg-green-600')}
            onClick={() => onToggle(s)}
            aria-label="Completar serie"
          >
            <Check />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onChange((e) => ({ ...e, sets: e.sets.filter((x) => x.id !== s.id) }))}
            aria-label="Borrar serie"
          >
            <X />
          </Button>
        </div>
      ))}

      <Button
        variant="secondary"
        size="sm"
        className="mt-2 w-full"
        onClick={() =>
          onChange((e) => {
            const last = e.sets.at(-1)
            return { ...e, sets: [...e.sets, { id: uid(), weight: last?.weight ?? null, reps: last?.reps ?? null, done: false }] }
          })
        }
      >
        <Plus /> Añadir serie
      </Button>
    </section>
  )
}

// Texto local para no perder "22," mientras se escribe; el teclado iOS en español usa coma decimal.
function NumberInput({ value, decimal, onValue }: { value: number | null; decimal?: boolean; onValue: (n: number | null) => void }) {
  const [text, setText] = useState(value?.toString().replace('.', ',') ?? '')
  return (
    <Input
      inputMode={decimal ? 'decimal' : 'numeric'}
      className="h-9 text-center"
      placeholder="–"
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        const n = parseFloat(e.target.value.replace(',', '.'))
        onValue(Number.isFinite(n) ? n : null)
      }}
    />
  )
}

function ExercisePicker({
  exercises,
  open,
  onOpenChange,
  onPick,
}: {
  exercises: Exercise[]
  open: boolean
  onOpenChange: (o: boolean) => void
  onPick: (exerciseId: string) => void
}) {
  const [q, setQ] = useState('')
  const results = exercises.filter((e) => matchesQuery(e, q))

  return (
    <BottomSheet
      tall
      open={open}
      onOpenChange={onOpenChange}
      title="Añadir ejercicio"
      header={<SearchInput placeholder="Buscar ejercicio o músculo" value={q} onChange={(e) => setQ(e.target.value)} />}
    >
      <ul>
        {results.map((e) => (
          <li key={e.id}>
            <ExerciseRow exercise={e} onClick={() => onPick(e.id)} />
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}
