import { ChevronRight } from 'lucide-react'
import { useExercises } from '@/features/exercises/queries'
import { plural } from '@/lib/format'
import type { Routine } from '@/types'

// Routine row: name, counters and the exercises it contains
export default function RoutineRow({ routine, onClick }: { routine: Routine; onClick: () => void }) {
  const exercises = useExercises()
  const names = routine.exercises.map((e) => exercises.find((x) => x.id === e.exerciseId)?.name).filter(Boolean)
  const sets = routine.exercises.reduce((n, e) => n + e.sets.length, 0)
  return (
    <button type="button" className="flex w-full items-center gap-group border-b py-group text-left" onClick={onClick}>
      <span className="min-w-0 flex-1 space-y-stack">
        <span className="text-body block truncate font-bold">{routine.name}</span>
        <span className="text-muted-foreground block font-mono text-label uppercase">
          <span className="text-primary font-bold">{plural(routine.exercises.length, 'ejercicio')}</span> · {plural(sets, 'serie')}
        </span>
        {names.length > 0 && <span className="text-muted-foreground block truncate text-small">{names.join(', ')}</span>}
      </span>
      <ChevronRight className="text-muted-foreground size-5 shrink-0" />
    </button>
  )
}
