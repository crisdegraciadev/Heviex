import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { useExercises } from '@/features/exercises/queries'
import { nextSet, type DraftExercise, type DraftSet } from '@/features/routines/draft'
import { cn } from '@/lib/utils'

const cols = 'grid grid-cols-[2.5rem_1fr_1fr_2.75rem] items-center gap-x-2'
// compact table field: ≥16px font or iOS zooms in
const cell =
  'bg-muted h-10 w-full rounded-md text-center font-mono text-base tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50'

// One routine exercise in the editor: its sets with kg and reps fields
export default function RoutineExerciseEditor({
  value,
  onChange,
  onRemove,
}: {
  value: DraftExercise
  onChange: (next: DraftExercise) => void
  onRemove: () => void
}) {
  const exercise = useExercises().find((e) => e.id === value.exerciseId)
  const name = exercise?.name ?? 'Ejercicio'
  const setSets = (sets: DraftSet[]) => onChange({ ...value, sets })
  const update = (i: number, patch: Partial<DraftSet>) => setSets(value.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)))

  return (
    <section aria-label={name}>
      <div className="mb-3 flex items-center gap-3">
        {exercise && <ExerciseThumb exercise={exercise} />}
        <h3 className="text-heading min-w-0 flex-1 truncate">{name}</h3>
        <Button variant="ghost" size="icon-lg" aria-label={`Quitar ${name}`} onClick={onRemove}>
          <X className="size-5" />
        </Button>
      </div>

      <div className={cn(cols, 'text-muted-foreground pb-1 font-mono text-micro uppercase')}>
        <span className="text-center">Serie</span>
        <span className="text-center">Kg</span>
        <span className="text-center">Reps</span>
      </div>
      <div className="space-y-1.5">
        {value.sets.map((s, i) => (
          <div key={s.id} className={cols}>
            <span className="text-muted-foreground text-center font-mono text-body">{i + 1}</span>
            <input
              className={cell}
              inputMode="decimal"
              placeholder="—"
              aria-label={`Kg serie ${i + 1}`}
              value={s.weight}
              onChange={(e) => update(i, { weight: e.target.value.replace(/[^\d.,]/g, '') })}
            />
            <input
              className={cell}
              inputMode="numeric"
              placeholder="—"
              aria-label={`Reps serie ${i + 1}`}
              value={s.reps}
              onChange={(e) => update(i, { reps: e.target.value.replace(/\D/g, '') })}
            />
            <Button
              variant="ghost"
              size="icon-lg"
              className="text-muted-foreground"
              aria-label={`Quitar serie ${i + 1}`}
              disabled={value.sets.length === 1}
              onClick={() => setSets(value.sets.filter((_, j) => j !== i))}
            >
              <X className="size-4" />
            </Button>
          </div>
        ))}
      </div>
      <Button
        variant="ghost"
        size="lg"
        className="text-primary mt-1.5 w-full"
        onClick={() => setSets([...value.sets, nextSet(value.sets)])}
      >
        <Plus /> Añadir serie
      </Button>
    </section>
  )
}
