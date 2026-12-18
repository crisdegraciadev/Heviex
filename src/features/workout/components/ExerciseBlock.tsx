import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import SetTag from '@/components/SetTag'
import { Button } from '@/components/ui/button'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { useExercises } from '@/features/exercises/queries'
import { cell } from '@/features/routines/components/RoutineExerciseEditor'
import { parseAmount } from '@/features/routines/draft'
import { uid } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { WorkoutExercise, WorkoutSet } from '@/types'

const cols = 'grid grid-cols-[2.75rem_1fr_1fr_2.75rem_2.75rem] items-center gap-x-row'

// One exercise of the workout in progress: its sets with kg/reps, done toggle and delete
export default function ExerciseBlock({
  value,
  onChange,
  onToggle,
}: {
  value: WorkoutExercise
  /** returning null removes the exercise */
  onChange: (fn: (e: WorkoutExercise) => WorkoutExercise | null) => void
  onToggle: (s: WorkoutSet) => void
}) {
  const exercise = useExercises().find((e) => e.id === value.exerciseId)
  const name = exercise?.name ?? 'Ejercicio'
  const setField = (id: string, patch: Partial<WorkoutSet>) =>
    onChange((e) => ({ ...e, sets: e.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))

  return (
    <section aria-label={name}>
      <div className="mb-group flex items-center gap-group">
        {exercise && <ExerciseThumb exercise={exercise} />}
        <h3 className="text-heading min-w-0 flex-1 truncate">{name}</h3>
        <Button variant="ghost" size="icon-lg" aria-label={`Quitar ${name}`} onClick={() => onChange(() => null)}>
          <X className="size-5" />
        </Button>
      </div>

      <div className={cn(cols, 'text-muted-foreground pb-1 font-mono text-micro uppercase')}>
        <span className="text-center">Serie</span>
        <span className="text-center">Kg</span>
        <span className="text-center">Reps</span>
      </div>
      <div className="space-y-row">
        {value.sets.map((s, i) => (
          <div key={s.id} className={cn(cols, 'rounded-md', s.done && 'bg-primary/10')}>
            <span className="grid place-items-center">
              <SetTag label={String(i + 1)} accent={s.done} />
            </span>
            <AmountInput label={`Kg serie ${i + 1}`} value={s.weight} decimal onValue={(weight) => setField(s.id, { weight })} />
            <AmountInput label={`Reps serie ${i + 1}`} value={s.reps} onValue={(reps) => setField(s.id, { reps })} />
            <Button
              size="icon-lg"
              variant={s.done ? 'default' : 'secondary'}
              aria-label={`Completar serie ${i + 1}`}
              aria-pressed={s.done}
              onClick={() => onToggle(s)}
            >
              <Check className="size-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={`Borrar serie ${i + 1}`}
              onClick={() => onChange((e) => ({ ...e, sets: e.sets.filter((x) => x.id !== s.id) }))}
            >
              <X className="size-5" />
            </Button>
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        size="lg"
        className="mt-row w-full"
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

// Local text so "22," isn't lost while typing; the Spanish iOS keyboard uses a decimal comma
function AmountInput({
  label,
  value,
  decimal,
  onValue,
}: {
  label: string
  value: number | null
  decimal?: boolean
  onValue: (n: number | null) => void
}) {
  const [text, setText] = useState(value?.toString().replace('.', ',') ?? '')
  return (
    <input
      className={cell}
      inputMode={decimal ? 'decimal' : 'numeric'}
      placeholder="—"
      aria-label={label}
      value={text}
      onChange={(e) => {
        const next = e.target.value.replace(decimal ? /[^\d.,]/g : /\D/g, '')
        setText(next)
        onValue(parseAmount(next))
      }}
    />
  )
}
