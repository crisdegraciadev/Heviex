import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { Plus } from 'lucide-react'
import Page from '@/components/Page'
import PageHeader from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import ExercisePickerSheet from '@/features/routines/components/ExercisePickerSheet'
import RoutineExerciseEditor from '@/features/routines/components/RoutineExerciseEditor'
import { fromDraft, newExercise, toDraft, type Draft } from '@/features/routines/draft'
import { useRoutine, useSaveRoutine } from '@/features/routines/queries'
import { uid } from '@/lib/format'
import { useAppNavigate } from '@/lib/navigation'
import { paths } from '@/routes'
import type { Routine } from '@/types'

// /workout/routines/new and /workout/routines/:id/edit
export default function RoutineEdit() {
  const { id } = useParams()
  const { data: routine } = useRoutine(id)
  if (!id) return <Editor />
  if (routine === undefined) return null
  if (routine === null) return <Navigate to={paths.workout} replace />
  return <Editor routine={routine} />
}

function Editor({ routine }: { routine?: Routine }) {
  const nav = useAppNavigate()
  const save = useSaveRoutine()
  const [draft, setDraft] = useState<Draft>(() => (routine ? toDraft(routine) : { name: '', exercises: [] }))
  const [picking, setPicking] = useState(false)
  // new → back to the list · edit → back to its detail
  const leave = () => nav.back(routine ? paths.routine(routine.id) : paths.workout)

  const submit = () => {
    const base = routine ?? { id: uid(), createdAt: new Date().toISOString() }
    save.mutate(fromDraft(draft, base), { onSuccess: leave })
  }

  return (
    <Page
      header={
        <PageHeader
          onBack={leave}
          title={routine ? 'Editar rutina' : 'Nueva rutina'}
          action={
            <Button size="lg" disabled={!draft.name.trim() || save.isPending} onClick={submit}>
              Guardar
            </Button>
          }
        >
          <Input
            aria-label="Nombre de la rutina"
            placeholder="Nombre de la rutina"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
        </PageHeader>
      }
    >
      <div className="space-y-section pt-section pb-section">
        {/* `block` between exercises; "Añadir ejercicio" at `section` from the last one */}
        <div className="space-y-block empty:hidden">
          {draft.exercises.map((ex, i) => (
            <RoutineExerciseEditor
              key={ex.id}
              value={ex}
              onChange={(next) => setDraft({ ...draft, exercises: draft.exercises.map((e, j) => (j === i ? next : e)) })}
              onRemove={() => setDraft({ ...draft, exercises: draft.exercises.filter((_, j) => j !== i) })}
            />
          ))}
        </div>
        <Button size="lg" className="w-full" onClick={() => setPicking(true)}>
          <Plus /> Añadir ejercicio
        </Button>
        {save.error && (
          <p role="alert" className="text-destructive text-small">
            {save.error.message}
          </p>
        )}
      </div>
      <ExercisePickerSheet
        open={picking}
        onOpenChange={setPicking}
        onPick={(exerciseId) => {
          setDraft({ ...draft, exercises: [...draft.exercises, newExercise(exerciseId)] })
          setPicking(false)
        }}
      />
    </Page>
  )
}
