import { useEffect, useState } from 'react'
import { Pin, Plus } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { deleteExerciseNote, listExerciseNotes, saveExerciseNote } from '@/api'
import { uid } from '@/lib/format'
import type { ExerciseNote } from '@/types'

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

// Notas personales del ejercicio: lista de filas; tocar una la edita en una hoja, "Añadir nota" crea otra
export default function ExerciseNotes({ exerciseId }: { exerciseId: string }) {
  const [notes, setNotes] = useState<ExerciseNote[]>([])
  const [editing, setEditing] = useState<ExerciseNote | null>(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    listExerciseNotes(exerciseId).then(setNotes)
  }, [exerciseId])

  const isNew = !!editing && !notes.some((n) => n.id === editing.id)
  const open = (note: ExerciseNote) => {
    setEditing(note)
    setDraft(note.text)
  }
  const close = () => setEditing(null)
  const done = async (action: Promise<void>) => {
    await action
    setNotes(await listExerciseNotes(exerciseId))
    close()
  }

  return (
    <>
      {notes.length > 0 ? (
        // lista con chincheta como viñeta, sin separadores
        <ul>
          {notes.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => open(n)} className="flex w-full gap-3 py-2 text-left">
                <Pin className="text-primary mt-1 size-4 shrink-0 rotate-45" aria-hidden />
                <span className="min-w-0 space-y-0.5">
                  <span className="line-clamp-4 block text-body whitespace-pre-wrap">{n.text}</span>
                  <span className="text-muted-foreground block font-mono text-label uppercase">{formatDate(n.updatedAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-small">Ajustes de la máquina, agarre, sensaciones… lo que quieras recordar.</p>
      )}

      <Button variant="tint" size="lg" className="mt-4 w-full" onClick={() => open({ id: uid(), text: '', updatedAt: '' })}>
        <Plus /> Añadir nota
      </Button>

      <BottomSheet
        open={!!editing}
        onOpenChange={(o) => !o && close()}
        title={isNew ? 'Nueva nota' : 'Editar nota'}
        footer={
          <>
            {isNew ? (
              <Button variant="secondary" size="lg" className="flex-1" onClick={close}>
                Cancelar
              </Button>
            ) : (
              <Button
                variant="destructive"
                size="lg"
                className="flex-1"
                onClick={() => editing && done(deleteExerciseNote(exerciseId, editing.id))}
              >
                Eliminar
              </Button>
            )}
            <Button
              size="lg"
              className="flex-1"
              disabled={!draft.trim()}
              onClick={() =>
                editing && done(saveExerciseNote(exerciseId, { ...editing, text: draft.trim(), updatedAt: new Date().toISOString() }))
              }
            >
              Guardar
            </Button>
          </>
        }
      >
        <Textarea
          aria-label="Nota"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribe tu nota…"
        />
      </BottomSheet>
    </>
  )
}
