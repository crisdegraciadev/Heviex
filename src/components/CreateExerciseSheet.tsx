import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import OptionGrid from '@/components/OptionGrid'
import { EQUIPMENT_OPTION_GROUPS, MUSCLE_OPTION_GROUPS } from '@/components/exerciseOptions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addCustomExercise } from '@/exercises'
import type { Exercise } from '@/types'

const label = 'text-muted-foreground mb-2 block font-mono text-[11px] tracking-[.08em] uppercase'

export default function CreateExerciseSheet({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (exercise: Exercise) => void
}) {
  const [name, setName] = useState('')
  const [muscle, setMuscle] = useState<string | null>(null)
  const [equipment, setEquipment] = useState<string | null>(null)
  const valid = name.trim() !== '' && muscle !== null
  const single = (set: (fn: (v: string | null) => string | null) => void) => (v: string) => set((cur) => (cur === v ? null : v))

  async function create() {
    if (!muscle) return
    const exercise = await addCustomExercise({ name, muscle, equipment })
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
          <Button size="lg" className="flex-1" disabled={!valid} onClick={create}>
            Crear
          </Button>
        </>
      }
    >
      <div className="space-y-7">
        <label className="block">
          <span className={label}>Nombre</span>
          <Input value={name} maxLength={80} placeholder="Press cerrado en multipower" onChange={(e) => setName(e.target.value)} />
        </label>
        <div>
          <span className={label}>Músculo principal</span>
          <OptionGrid groups={MUSCLE_OPTION_GROUPS} selected={muscle ? [muscle] : []} onToggle={single(setMuscle)} />
        </div>
        <div>
          <span className={label}>Equipamiento</span>
          <OptionGrid groups={EQUIPMENT_OPTION_GROUPS} selected={equipment ? [equipment] : []} onToggle={single(setEquipment)} />
        </div>
      </div>
    </BottomSheet>
  )
}
