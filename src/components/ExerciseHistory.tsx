import { useEffect, useState } from 'react'
import { listExerciseHistory, type ExerciseHistoryEntry } from '@/api'
import { cn } from '@/lib/utils'
import type { WorkoutSet } from '@/types'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const fmtNum = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 })

// Mejor serie del entreno (se resalta en el acento): más peso y, a igual peso, más reps
const bestIndex = (sets: WorkoutSet[]) =>
  sets.reduce((best, s, i) => {
    const b = sets[best]
    const better = (s.weight ?? 0) - (b.weight ?? 0) || (s.reps ?? 0) - (b.reps ?? 0)
    return better > 0 ? i : best
  }, 0)

const cols = 'grid grid-cols-[1fr_3.5rem_3.5rem] items-baseline gap-x-3'

// Pestaña "Historial": cada entreno con este ejercicio y sus series
export default function ExerciseHistory({ exerciseId }: { exerciseId: string }) {
  const [entries, setEntries] = useState<ExerciseHistoryEntry[] | null>(null)

  useEffect(() => {
    listExerciseHistory(exerciseId).then(setEntries)
  }, [exerciseId])

  if (!entries) return null
  if (!entries.length)
    return <p className="text-muted-foreground pt-6 text-small">Aún no has hecho este ejercicio. Aquí verás tus series de cada entreno.</p>

  return (
    <ul className="pt-5 pb-6">
      {entries.map(({ workout, sets }, n) => {
        const best = bestIndex(sets)
        return (
          // línea de tiempo: punto en el acento por entreno, unidos por una línea vertical fina
          <li key={workout.id} className="relative pb-8 pl-6 last:pb-0">
            <span aria-hidden className="bg-primary absolute top-[7px] left-0 size-2.5 rounded-full" />
            {n < entries.length - 1 && <span aria-hidden className="bg-border absolute top-6 -bottom-[3px] left-[4.5px] w-px" />}
            <h3 className="text-heading truncate">{workout.name}</h3>
            <p className="text-muted-foreground mt-0.5 font-mono text-label uppercase">{formatDate(workout.startedAt)}</p>

            <div className="mt-3">
              <div className={cn(cols, 'text-muted-foreground px-3 pb-1 font-mono text-micro uppercase')}>
                <span>Serie</span>
                <span className="text-center">Kg</span>
                <span className="text-center">Reps</span>
              </div>
              {/* filas alternas resaltadas, como una tabla */}
              <div>
                {sets.map((s, i) => (
                  <div
                    key={s.id}
                    className={cn(
                      cols,
                      'even:bg-muted rounded-md px-3 py-1.5 font-mono text-body tabular-nums',
                      i === best && 'text-primary font-bold',
                    )}
                  >
                    <span className={cn(i !== best && 'text-muted-foreground')}>{i + 1}</span>
                    <span className="text-center">{s.weight == null ? '—' : fmtNum(s.weight)}</span>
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
