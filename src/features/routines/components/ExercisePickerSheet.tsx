import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import ExerciseSearch from '@/features/exercises/components/ExerciseSearch'
import { useExercises } from '@/features/exercises/queries'
import { matchesFilters, type ExerciseFilters } from '@/features/exercises/search'

const NO_FILTERS: ExerciseFilters = { q: '', muscles: [], equipment: [] }

// Pick an exercise from the library (catalog + custom): same search and filters as the Exercises page
export default function ExercisePickerSheet({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (exerciseId: string) => void
}) {
  const exercises = useExercises()
  const [filters, setFilters] = useState(NO_FILTERS)
  const results = exercises.filter((e) => matchesFilters(e, filters))
  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => (onOpenChange(o), o || setFilters(NO_FILTERS))}
      title="Añadir ejercicio"
      tall
      header={<ExerciseSearch exercises={exercises} value={filters} onChange={setFilters} />}
    >
      {results.length ? (
        <ul className="border-t">
          {results.map((e) => (
            <li key={e.id} className="[contain-intrinsic-size:auto_77px] [content-visibility:auto]">
              <ExerciseRow exercise={e} onClick={() => (onPick(e.id), setFilters(NO_FILTERS))} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground py-section text-center text-small">Sin resultados.</p>
      )}
    </BottomSheet>
  )
}
