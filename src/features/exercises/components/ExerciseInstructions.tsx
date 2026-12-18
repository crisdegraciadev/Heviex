import ExerciseNotes from '@/features/exercises/components/ExerciseNotes'
import ExercisePoses from '@/features/exercises/components/ExercisePoses'
import SectionLabel from '@/components/SectionLabel'
import type { Exercise } from '@/types'

// "Indicaciones" tab: how to do the exercise + personal notes
export default function ExerciseInstructions({ exercise }: { exercise: Exercise }) {
  return (
    // without a photo (e.g. custom) the first section needs its top margin
    <div className="space-y-8 pb-6 [&>section:first-child]:pt-6">
      {/* full bleed: edge to edge of the screen */}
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
