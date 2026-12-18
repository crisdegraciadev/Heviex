import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { useExercises } from '@/features/exercises/queries'
import SetSheet from '@/features/routines/components/SetSheet'
import { nextSet, setLabels, type DraftExercise, type DraftSet } from '@/features/routines/draft'
import { cn } from '@/lib/utils'

const cols = 'grid grid-cols-[2.75rem_1fr_1fr] items-center gap-x-row'
// compact table field: ≥16px font or iOS zooms in; the "—" placeholder hides on focus (the centered caret would sit on it)
export const cell =
  'bg-muted h-11 w-full rounded-md focus:placeholder:text-transparent text-center font-mono text-base tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring/50'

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
  const labels = setLabels(value.sets)
  // set whose sheet is open (kept while it closes, so the selected type doesn't flash)
  const [editing, setEditing] = useState(0)
  const [open, setOpen] = useState(false)
  const setTitle = (i: number) => (labels[i] === 'A' ? 'Serie de aproximación' : `Serie ${labels[i]}`)

  return (
    <section aria-label={name}>
      <div className="mb-group flex items-center gap-group">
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
      <div className="space-y-row">
        {value.sets.map((s, i) => (
          <div key={s.id} className={cols}>
            {/* the number opens the set's sheet: type (normal / approach) and delete */}
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={`${setTitle(i)}: cambiar tipo o eliminar`}
              className={cn('font-mono text-body font-bold', labels[i] === 'A' ? 'text-primary' : 'text-muted-foreground')}
              onClick={() => (setEditing(i), setOpen(true))}
            >
              {labels[i]}
            </Button>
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
          </div>
        ))}
      </div>
      <Button variant="outline" size="lg" className="mt-row w-full" onClick={() => setSets([...value.sets, nextSet(value.sets)])}>
        <Plus /> Añadir serie
      </Button>
      <SetSheet
        open={open}
        onOpenChange={setOpen}
        warmup={!!value.sets[editing]?.warmup}
        onType={(warmup) => {
          const { warmup: _, ...set } = value.sets[editing]
          setSets(value.sets.map((s, j) => (j === editing ? (warmup ? { ...set, warmup: true } : set) : s)))
          setOpen(false)
        }}
        onDelete={() => {
          setSets(value.sets.filter((_, j) => j !== editing))
          setOpen(false)
        }}
      />
    </section>
  )
}
