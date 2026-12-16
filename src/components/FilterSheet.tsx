import { useState } from 'react'
import BottomSheet from '@/components/BottomSheet'
import OptionGrid, { type OptionGroup } from '@/components/OptionGrid'
import { Button } from '@/components/ui/button'

// Filtro de selección múltiple: botón (con badge si hay filtros) → hoja con OptionGrid.
// La selección es un borrador hasta pulsar "Mostrar N resultados"; cerrar deslizando la descarta.
// Los filtros activos solo se ven entrando en la hoja (decisión de producto).
export default function FilterSheet({
  title,
  label,
  groups,
  value,
  onChange,
  countFor,
}: {
  title: string
  /** texto del botón, p. ej. "Equipo" */
  label: string
  groups: OptionGroup[]
  value: string[]
  onChange: (value: string[]) => void
  /** nº de resultados que daría el borrador */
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
        className={active ? 'font-mono text-xs font-bold tracking-wider uppercase' : 'border-input font-mono text-xs tracking-wider uppercase'}
        onClick={() => {
          setDraft(value)
          setOpen(true)
        }}
      >
        <span className="truncate">{label}</span>
        {active && (
          <span className="bg-primary text-primary-foreground flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 text-[11px] font-bold">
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
