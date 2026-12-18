import SetTag from '@/components/SetTag'
import { setLabels } from '@/features/routines/draft'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { RoutineSet } from '@/types'

const setCols = 'grid grid-cols-[1fr_4.5rem_4.5rem] items-center gap-x-group'

/** SERIE · KG · REPS header */
function SetsHeader({ className }: { className?: string }) {
  return (
    <div className={cn(setCols, 'text-muted-foreground px-gutter py-2 font-mono text-micro uppercase', className)}>
      <span>Serie</span>
      <span className="text-center">Kg</span>
      <span className="text-center">Reps</span>
    </div>
  )
}

// Read-only target sets: header, then the set number as a tag (same look as the exercise history)
export default function RoutineSets({ sets }: { sets: RoutineSet[] }) {
  const labels = setLabels(sets)
  return (
    // full-width table, edge to edge of the screen, under the exercise's bg-card strip
    <div className="-mx-gutter pb-row">
      <SetsHeader />
      <div>
        {sets.map((s, i) => (
          <div key={s.id} className={cn(setCols, 'even:bg-muted/40 px-gutter py-1.5 font-mono text-body tabular-nums')}>
            <SetTag label={labels[i]} accent={labels[i] === 'A'} />
            <span className="text-center">{s.weight == null ? '—' : formatNumber(s.weight)}</span>
            <span className="text-center">{s.reps ?? '—'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
