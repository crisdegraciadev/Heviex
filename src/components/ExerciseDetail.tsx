import CustomBadge from '@/components/CustomBadge'
import { Badge } from '@/components/ui/badge'
import { EQUIPMENT, LEVELS, MUSCLES, imageUrl } from '@/exercises'
import type { Exercise } from '@/types'

export default function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  const [start, end] = exercise.images
  return (
    <div className="space-y-5">
      {start && (
        <div className="bg-muted relative aspect-[3/2] overflow-hidden rounded-lg">
          <img src={imageUrl(start)} alt="Posición inicial" className="absolute inset-0 size-full object-cover" />
          {end && <img src={imageUrl(end)} alt="Posición final" className="animate-pose absolute inset-0 size-full object-cover" />}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {exercise.custom && <CustomBadge />}
        {exercise.primaryMuscles.map((m) => (
          <Badge key={m}>{MUSCLES[m] ?? m}</Badge>
        ))}
        {exercise.secondaryMuscles.map((m) => (
          <Badge key={m} variant="secondary">
            {MUSCLES[m] ?? m}
          </Badge>
        ))}
        {exercise.equipment && <Badge variant="outline">{EQUIPMENT[exercise.equipment] ?? exercise.equipment}</Badge>}
        {exercise.level && <Badge variant="outline">{LEVELS[exercise.level] ?? exercise.level}</Badge>}
      </div>

      {exercise.instructions.length > 0 && (
      <section>
        <h3 className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[.08em] uppercase">Instrucciones</h3>
        <ol className="text-muted-foreground list-decimal space-y-2 pl-5 text-sm">
          {exercise.instructions.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </section>
      )}
    </div>
  )
}
