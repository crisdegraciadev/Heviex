import ExercisePoses from '@/features/exercises/components/ExercisePoses'
import { MUSCLES } from '@/features/exercises/labels'
import type { Exercise } from '@/types'

const muscles = (list: string[]) => list.map((m) => MUSCLES[m] ?? m).join(', ')

// Pestaña "Resumen": foto + músculos que trabaja
export default function ExerciseSummary({ exercise }: { exercise: Exercise }) {
  const rows = [
    { label: 'Principal', value: muscles(exercise.primaryMuscles), accent: true },
    { label: 'Secundarios', value: muscles(exercise.secondaryMuscles) },
  ].filter((r) => r.value) // sin dato, la línea no aparece
  return (
    // sin foto (p. ej. custom) la ficha necesita su margen superior
    <div className="space-y-4 pb-6 [&>dl:first-child]:mt-6">
      {/* a sangre, igual que en Indicaciones */}
      <ExercisePoses exercise={exercise} className="-mx-4 rounded-none" />

      {/* ficha compacta: una línea por dato */}
      <dl className="text-small space-y-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline gap-2">
            <dt className="text-muted-foreground shrink-0 font-mono text-label uppercase">{r.label}</dt>
            <dd className={r.accent ? 'text-primary font-semibold' : undefined}>{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
