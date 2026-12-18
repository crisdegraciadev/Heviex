import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import CustomBadge from '@/features/exercises/components/CustomBadge'
import ExerciseThumb from '@/features/exercises/components/ExerciseThumb'
import { EQUIPMENT, MUSCLES } from '@/features/exercises/labels'
import { cn } from '@/lib/utils'
import type { Exercise } from '@/types'

// Exercise row for any list or heading: thumb, name and "MUSCLE · detail" (equipment by default).
// No card; a list draws the lines between rows (`divide-y`)
export default function ExerciseRow({
  exercise,
  onClick,
  detail,
  chevron,
  className,
}: {
  exercise: Exercise
  onClick: () => void
  detail?: ReactNode
  chevron?: boolean
  className?: string
}) {
  const muscles = exercise.primaryMuscles.map((m) => MUSCLES[m] ?? m).join(', ')
  const equipment = exercise.equipment ? (EQUIPMENT[exercise.equipment] ?? exercise.equipment) : null
  const after = detail ?? equipment
  return (
    <button type="button" className={cn('flex w-full items-center gap-group py-group text-left', className)} onClick={onClick}>
      <ExerciseThumb exercise={exercise} />
      <span className="min-w-0 flex-1 space-y-stack">
        <span className="flex min-w-0 items-center gap-row">
          <span className="text-body truncate font-bold">{exercise.name}</span>
          {exercise.custom && <CustomBadge />}
        </span>
        <span className="text-muted-foreground block truncate font-mono text-label uppercase">
          <span className="text-primary font-bold">{muscles}</span>
          {after && <> · {after}</>}
        </span>
      </span>
      {chevron && <ChevronRight className="text-muted-foreground size-5 shrink-0" />}
    </button>
  )
}
