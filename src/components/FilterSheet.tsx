import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import OptionGrid, { type OptionGroup } from '@/components/OptionGrid'
import { Button } from '@/components/ui/button'

// Multi-select filter: button (with badge if there are filters) → sheet with OptionGrid.
// The selection is a draft until "Mostrar N resultados" is tapped; swiping it closed discards it.
// Active filters are only visible inside the sheet (product decision).
export default function FilterSheet({
  title,
  label,
  groups,
  value,
  onChange,
  countFor,
}: {
  title: string
  /** button text, e.g. "Equipo" */
  label: string
  groups: OptionGroup[]
  value: string[]
  onChange: (value: string[]) => void
  /** number of results the draft would give */
  countFor: (draft: string[]) => number
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const toggle = (v: string) => setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]))
  const count = countFor(draft)
  const active = value.length > 0

  return (
    <>
      <Button
        type="button"
        size="lg"
        variant={active ? 'tint' : 'secondary'}
        className={active ? 'font-mono text-control font-bold uppercase' : 'border-input font-mono text-control uppercase'}
        onClick={() => {
          setDraft(value)
          setOpen(true)
        }}
      >
        <span className="truncate">{label}</span>
        {active && (
          <span className="bg-primary text-primary-foreground flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 font-mono text-label font-bold">
            {value.length}
          </span>
        )}
      </Button>

      <BottomSheet
        tall
        open={open}
        onOpenChange={setOpen}
        title={title}
        footer={
          <>
            <Button size="lg" variant="secondary" className="flex-1" onClick={() => setDraft([])}>
              Eliminar filtros
            </Button>
            <Button
              size="lg"
              className="flex-1"
              onClick={() => {
                onChange(draft)
                setOpen(false)
              }}
            >
              Mostrar {count} {count === 1 ? 'resultado' : 'resultados'}
            </Button>
          </>
        }
      >
        <OptionGrid groups={groups} selected={draft} onToggle={toggle} />
      </BottomSheet>
    </>
  )
}
