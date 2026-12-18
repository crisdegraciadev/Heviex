import type { ReactNode } from 'react'
import SectionLabel from '@/components/SectionLabel'
import { cn } from '@/lib/utils'

export type Option = { value: string; label: string; icon?: ReactNode }
export type OptionGroup = { label?: string; options: Option[] }

// Grid of selectable cards (icon in a circle + text). Works for single or multiple
// selection: the caller decides what onToggle does.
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
    <div className="space-y-section">
      {groups.map((g, i) => (
        <section key={g.label ?? i}>
          {g.label && <SectionLabel>{g.label}</SectionLabel>}
          <div className="grid grid-cols-2 gap-row">
            {g.options.map((o) => {
              const on = selected.includes(o.value)
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onToggle(o.value)}
                  className={cn(
                    'bg-muted flex min-h-16 items-center gap-group rounded-lg border p-2.5 text-left text-small leading-tight font-semibold transition-colors',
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
