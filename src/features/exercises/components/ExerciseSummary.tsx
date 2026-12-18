import ExercisePoses from '@/features/exercises/components/ExercisePoses'
import { MUSCLES } from '@/features/exercises/labels'
import type { Exercise } from '@/types'

const muscles = (list: string[]) => list.map((m) => MUSCLES[m] ?? m).join(', ')

// "Resumen" tab: photo + muscles worked
export default function ExerciseSummary({ exercise }: { exercise: Exercise }) {
  const rows = [
    { label: 'Principal', value: muscles(exercise.primaryMuscles), accent: true },
    { label: 'Secundarios', value: muscles(exercise.secondaryMuscles) },
  ].filter((r) => r.value) // no data, no line
  return (
    // without a photo (e.g. custom) the card needs its top margin
    <div className="space-y-section pb-section [&>dl:first-child]:mt-section">
      {/* full bleed, same as in Indicaciones */}
      <ExercisePoses exercise={exercise} className="-mx-gutter rounded-none" />

      {/* compact card: one line per field */}
      <dl className="text-small space-y-row">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline gap-row">
            <dt className="text-muted-foreground shrink-0 font-mono text-label uppercase">{r.label}</dt>
            <dd className={r.accent ? 'text-primary font-semibold' : undefined}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
