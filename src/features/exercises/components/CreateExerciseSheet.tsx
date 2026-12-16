import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import OptionGrid from '@/components/OptionGrid'
import SectionLabel from '@/components/SectionLabel'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/features/exercises/components/exerciseOptions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateExercise } from '@/features/exercises/queries'
import type { Exercise } from '@/types'

export default function CreateExerciseSheet({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (exercise: Exercise) => void
}) {
  const createExercise = useCreateExercise()
  const [name, setName] = useState('')
  const [muscle, setMuscle] = useState<string | null>(null)
  const [equipment, setEquipment] = useState<string | null>(null)
  const valid = name.trim() !== '' && muscle !== null
  const single = (set: (fn: (v: string | null) => string | null) => void) => (v: string) => set((cur) => (cur === v ? null : v))

  async function create() {
    if (!muscle) return
    const exercise = await createExercise.mutateAsync({ name, muscle, equipment })
    setName('')
    setMuscle(null)
    setEquipment(null)
    onCreated(exercise)
  }

  return (
    <BottomSheet
      tall
      open={open}
      onOpenChange={onOpenChange}
      title="Crear ejercicio"
      footer={
        <>
          <Button size="lg" variant="secondary" className="flex-1" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button size="lg" className="flex-1" disabled={!valid || createExercise.isPending} onClick={create}>
            Crear
          </Button>
        </>
      }
    >
      <div className="space-y-7">
        <label className="block">
          <SectionLabel as="span" className="mb-2">Nombre</SectionLabel>
          <Input value={name} maxLength={80} placeholder="Press cerrado en multipower" onChange={(e) => setName(e.target.value)} />
        </label>
        <div>
          <SectionLabel as="span">Músculo principal</SectionLabel>
          <OptionGrid groups={MUSCLE_OPTION_GROUPS} selected={muscle ? [muscle] : []} onToggle={single(setMuscle)} />
        </div>
        <div>
          <SectionLabel as="span">Equipamiento</SectionLabel>
          <OptionGrid groups={EQUIPMENT_OPTION_GROUPS} selected={equipment ? [equipment] : []} onToggle={single(setEquipment)} />
        </div>
      </div>
    </BottomSheet>
  )
}
