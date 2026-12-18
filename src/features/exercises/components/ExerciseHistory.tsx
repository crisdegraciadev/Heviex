import SetTag from '@/components/SetTag'
import { useExerciseHistory } from '@/features/exercises/queries'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { WorkoutSet } from '@/types'

// Best set of the workout (highlighted in the accent): most weight and, at equal weight, most reps
const bestIndex = (sets: WorkoutSet[]) =>
  sets.reduce((best, s, i) => {
    const b = sets[best]
    const better = (s.weight ?? 0) - (b.weight ?? 0) || (s.reps ?? 0) - (b.reps ?? 0)
    return better > 0 ? i : best
  }, 0)

const cols = 'grid grid-cols-[1fr_3.5rem_3.5rem] items-baseline gap-x-group'

// "Historial" tab: each workout with this exercise and its sets
export default function ExerciseHistory({ exerciseId }: { exerciseId: string }) {
  const { data: entries } = useExerciseHistory(exerciseId)

  if (!entries) return null
  if (!entries.length)
    return (
      <p className="text-muted-foreground pt-section text-small">Aún no has hecho este ejercicio. Aquí verás tus series de cada entreno.</p>
    )

  return (
    <ul className="pb-section">
      {entries.map(({ workout, sets }, n) => {
        const best = bestIndex(sets)
        return (
          // timeline: an accent dot per workout, joined by a thin vertical line
          <li key={workout.id} className="relative pl-6">
            <span aria-hidden className="bg-primary absolute z-10 top-[calc(var(--spacing-row)+7px)] left-0 size-2.5 rounded-full" />
            {n < entries.length - 1 && <span aria-hidden className="bg-border absolute z-10 top-[calc(var(--spacing-row)+1.5rem)] -bottom-[calc(var(--spacing-row)+7px)] left-[4.5px] w-px" />}
            {/* full-width bg-card strip from the screen's left edge (under the timeline) to the right one; text stays aligned */}
            <div className="bg-card -mr-gutter -ml-[calc(1.5rem+var(--spacing-gutter))] border-y py-row pr-gutter pl-[calc(1.5rem+var(--spacing-gutter))]">
              <h3 className="text-heading truncate">{workout.name}</h3>
              <p className="text-muted-foreground mt-stack font-mono text-label uppercase">{formatDate(workout.startedAt)}</p>
            </div>

            <div className="-mr-gutter -ml-[calc(1.5rem+var(--spacing-gutter))] pb-row">
              <div className={cn(cols, 'text-muted-foreground py-2 pr-gutter pl-[calc(1.5rem+var(--spacing-gutter))] font-mono text-micro uppercase')}>
                <span>Serie</span>
                <span className="text-center">Kg</span>
                <span className="text-center">Reps</span>
              </div>
              <div>
                {sets.map((s, i) => (
                  <div
                    key={s.id}
                    className={cn(
                      cols,
                      'even:bg-muted/40 py-1.5 pr-gutter pl-[calc(1.5rem+var(--spacing-gutter))] font-mono text-body tabular-nums',
                      i === best && 'text-primary font-bold',
                    )}
                  >
                    <SetTag label={String(i + 1)} accent={i === best} />
                    <span className="text-center">{s.weight == null ? '—' : formatNumber(s.weight)}</span>
                    <span className="text-center">{s.reps ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
