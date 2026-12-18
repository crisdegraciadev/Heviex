import FilterSheet from '@/components/FilterSheet'
import SearchInput from '@/components/SearchInput'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/features/exercises/components/exerciseOptions'
import { matchesFilters, type ExerciseFilters } from '@/features/exercises/search'
import type { Exercise } from '@/types'

// Library search: text + equipment and muscle filters (Exercises page and the routine exercise picker)
export default function ExerciseSearch({
  exercises,
  value,
  onChange,
}: {
  exercises: Exercise[]
  value: ExerciseFilters
  onChange: (next: ExerciseFilters) => void
}) {
  const count = (f: ExerciseFilters) => exercises.filter((e) => matchesFilters(e, f)).length
  return (
    <>
      <SearchInput
        placeholder="Buscar ejercicio"
        aria-label="Buscar ejercicio"
        value={value.q}
        onChange={(e) => onChange({ ...value, q: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-row">
        <FilterSheet
          title="Equipamiento"
          label="Equipo"
          groups={EQUIPMENT_OPTION_GROUPS}
          value={value.equipment}
          onChange={(equipment) => onChange({ ...value, equipment })}
          countFor={(equipment) => count({ ...value, equipment })}
        />
        <FilterSheet
          title="Grupo muscular"
          label="Músculos"
          groups={MUSCLE_OPTION_GROUPS}
          value={value.muscles}
          onChange={(muscles) => onChange({ ...value, muscles })}
          countFor={(muscles) => count({ ...value, muscles })}
        />
      </div>
    </>
  )
}
