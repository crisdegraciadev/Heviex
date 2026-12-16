import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Option = { value: string; label: string; icon?: ReactNode }
export type OptionGroup = { label?: string; options: Option[] }

// Rejilla de tarjetas seleccionables (icono en círculo + texto). Sirve para selección
// simple o múltiple: quien la usa decide qué hace onToggle.
export default function OptionGrid({
  groups,
  selected,
  onToggle,
}: {
  groups: OptionGroup[]
  selected: string[]
  onToggle: (value: string) => void
}) {
  return (
    <div className="space-y-5">
      {groups.map((g, i) => (
        <section key={g.label ?? i}>
          {g.label && <h3 className="text-muted-foreground mb-3 font-mono text-[11px] tracking-[.08em] uppercase">{g.label}</h3>}
          <div className="grid grid-cols-2 gap-3">
            {g.options.map((o) => {
              const on = selected.includes(o.value)
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onToggle(o.value)}
                  className={cn(
                    'bg-muted flex min-h-16 items-center gap-3 rounded-lg border p-2.5 text-left text-sm leading-tight font-semibold transition-colors',
                    on ? 'border-primary bg-primary/15' : 'border-transparent',
                  )}
                >
                  {o.icon && (
                    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-neutral-900 [&_svg]:size-6">
                      {o.icon}
                    </span>
                  )}
                  {o.label}
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
