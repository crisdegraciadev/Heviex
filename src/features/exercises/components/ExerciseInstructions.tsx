import ExerciseNotes from '@/features/exercises/components/ExerciseNotes'
import ExercisePoses from '@/features/exercises/components/ExercisePoses'
import SectionLabel from '@/components/SectionLabel'
import type { Exercise } from '@/types'

// Pestaña "Indicaciones": cómo se hace el ejercicio + notas personales
export default function ExerciseInstructions({ exercise }: { exercise: Exercise }) {
  return (
    // sin foto (p. ej. custom) la primera sección necesita su margen superior
    <div className="space-y-8 pb-6 [&>section:first-child]:pt-6">
      {/* a sangre: de borde a borde de la pantalla */}
      <ExercisePoses exercise={exercise} className="-mx-4 rounded-none" />

      <section>
        <SectionLabel>Cómo se hace</SectionLabel>
        {exercise.instructions.length > 0 ? (
          <ol className="space-y-4">
            {exercise.instructions.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-primary pt-0.5 font-mono text-label font-bold">{String(i + 1).padStart(2, '0')}</span>
                <p className="text-body">{step}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-muted-foreground text-small">Este ejercicio no tiene indicaciones.</p>
        )}
      </section>

      <section>
        <SectionLabel>Mis notas</SectionLabel>
        <ExerciseNotes exerciseId={exercise.id} />
      </section>
    </div>
  )
}
