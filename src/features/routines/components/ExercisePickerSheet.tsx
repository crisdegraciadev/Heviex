import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import SearchInput from '@/components/SearchInput'
import ExerciseRow from '@/features/exercises/components/ExerciseRow'
import { useExercises } from '@/features/exercises/queries'
import { matchesQuery } from '@/features/exercises/search'

// Pick an exercise from the library (catalog + custom) by searching by name or muscle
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
  const [q, setQ] = useState('')
  const results = exercises.filter((e) => matchesQuery(e, q))
  return (
    <BottomSheet
      open={open}
      onOpenChange={(o) => (onOpenChange(o), o || setQ(''))}
      title="Añadir ejercicio"
      tall
      header={<SearchInput placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" value={q} onChange={(e) => setQ(e.target.value)} />}
    >
      {results.length ? (
        <ul className="border-t">
          {results.map((e) => (
            <li key={e.id} className="[contain-intrinsic-size:auto_77px] [content-visibility:auto]">
              <ExerciseRow exercise={e} onClick={() => (onPick(e.id), setQ(''))} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground py-6 text-center text-small">Ningún ejercicio coincide con «{q}».</p>
      )}
    </BottomSheet>
  )
}
