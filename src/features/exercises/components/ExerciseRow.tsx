import CustomBadge from '@/features/exercises/components/CustomBadge'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { EQUIPMENT, MUSCLES } from '@/features/exercises/labels'
import type { Exercise } from '@/types'

// Fila de ejercicio para cualquier lista: sin tarjeta, separada por línea fina (la lista pone border-t)
export default function ExerciseRow({ exercise, onClick }: { exercise: Exercise; onClick: () => void }) {
  const muscles = exercise.primaryMuscles.map((m) => MUSCLES[m] ?? m).join(', ')
  const equipment = exercise.equipment ? (EQUIPMENT[exercise.equipment] ?? exercise.equipment) : null
  return (
    <button type="button" className="flex w-full items-center gap-3.5 border-b py-3 text-left" onClick={onClick}>
      <ExerciseThumb exercise={exercise} />
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-body truncate font-bold">{exercise.name}</span>
          {exercise.custom && <CustomBadge />}
        </span>
        <span className="text-muted-foreground block truncate font-mono text-label uppercase">
          <span className="text-primary font-bold">{muscles}</span>
          {equipment && ` · ${equipment}`}
        </span>
      </span>
    </button>
  )
}
