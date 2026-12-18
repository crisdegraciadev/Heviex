import CustomBadge from '@/features/exercises/components/CustomBadge'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { EQUIPMENT, MUSCLES } from '@/features/exercises/labels'
import type { Exercise } from '@/types'

// Exercise row for any list: no card, separated by a thin line (the list sets border-t)
export default function ExerciseRow({ exercise, onClick }: { exercise: Exercise; onClick: () => void }) {
  const muscles = exercise.primaryMuscles.map((m) => MUSCLES[m] ?? m).join(', ')
  const equipment = exercise.equipment ? (EQUIPMENT[exercise.equipment] ?? exercise.equipment) : null
  return (
    <button type="button" className="flex w-full items-center gap-group border-b py-group text-left" onClick={onClick}>
      <ExerciseThumb exercise={exercise} />
      <span className="min-w-0 flex-1 space-y-stack">
        <span className="flex min-w-0 items-center gap-row">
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
