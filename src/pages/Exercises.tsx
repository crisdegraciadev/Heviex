import { useState } from 'react'
import { Plus } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import CreateExerciseSheet from '@/components/CreateExerciseSheet'
import ExerciseDetail from '@/components/ExerciseDetail'
import ExerciseRow from '@/components/ExerciseRow'
import FilterSheet from '@/components/FilterSheet'
import PageHeader from '@/components/PageHeader'
import SearchInput from '@/components/SearchInput'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/components/exerciseOptions'
import { Button } from '@/components/ui/button'
import { matchesQuery, useExercises } from '@/exercises'
import type { Exercise } from '@/types'

type Filters = { q: string; muscles: string[]; equipment: string[] }

const matches = (e: Exercise, f: Filters) =>
  (f.muscles.length === 0 || e.primaryMuscles.some((m) => f.muscles.includes(m))) &&
  (f.equipment.length === 0 || (e.equipment !== null && f.equipment.includes(e.equipment))) &&
  matchesQuery(e, f.q)

export default function Exercises() {
  const exercises = useExercises()
  const [q, setQ] = useState('')
  const [muscles, setMuscles] = useState<string[]>([])
  const [equipment, setEquipment] = useState<string[]>([])
  const [creating, setCreating] = useState(false)
  // Detalle en hoja y no en ruta: al cerrarla se conservan búsqueda, filtros y scroll
  const [selected, setSelected] = useState<Exercise | null>(null)

  const filters = { q, muscles, equipment }
  const count = (f: Filters) => (exercises ?? []).filter((e) => matches(e, f)).length
  const results = (exercises ?? []).filter((e) => matches(e, filters))

  return (
    <div>
      <PageHeader
        title="Ejercicios"
        eyebrow={
          exercises && (
            <>
              Biblioteca · <span className="text-primary">{exercises.length}</span> ejercicios
            </>
          )
        }
        action={
          <Button variant="tint" size="icon-lg" aria-label="Crear ejercicio" onClick={() => setCreating(true)}>
            <Plus className="size-[22px]" />
          </Button>
        }
      >
        <SearchInput placeholder="Buscar ejercicio" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="grid grid-cols-2 gap-2.5">
          <FilterSheet
            title="Equipamiento"
            label="Equipo"
            groups={EQUIPMENT_OPTION_GROUPS}
            value={equipment}
            onChange={setEquipment}
            countFor={(draft) => count({ ...filters, equipment: draft })}
          />
          <FilterSheet
            title="Grupo muscular"
            label="Músculos"
            groups={MUSCLE_OPTION_GROUPS}
            value={muscles}
            onChange={setMuscles}
            countFor={(draft) => count({ ...filters, muscles: draft })}
          />
        </div>
      </PageHeader>

      {!exercises && <p className="text-muted-foreground py-4 text-sm">Cargando…</p>}
      {exercises && results.length === 0 && <p className="text-muted-foreground py-4 text-sm">Sin resultados.</p>}

      {/* ponytail: ~900 filas sin virtualizar, con imágenes lazy; virtualizar si va lento en el iPhone */}
      <ul className="border-t">
        {results.map((e) => (
          <li key={e.id}>
            <ExerciseRow exercise={e} onClick={() => setSelected(e)} />
          </li>
        ))}
      </ul>

      <BottomSheet tall open={!!selected} onOpenChange={(o) => !o && setSelected(null)} title={selected?.name}>
        {selected && <ExerciseDetail exercise={selected} />}
      </BottomSheet>

      <CreateExerciseSheet
        open={creating}
        onOpenChange={setCreating}
        onCreated={(e) => {
          setCreating(false)
          setSelected(e) // confirma mostrando el ejercicio recién creado
        }}
      />
    </div>
  )
}
