import type { LucideIcon } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import { cn } from '@/lib/utils'

export type Option = { label: string; icon: LucideIcon; onSelect: () => void; destructive?: boolean }

// "⋯" menu of a page or item: a sheet with one row per action (plain icon + label), no separators, 48px rows; no visible header
export default function OptionsSheet({
  open,
  onOpenChange,
  title,
  options,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  options: Option[]
}) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title} hideTitle>
      <ul className="-mx-row space-y-row pb-group">
        {options.map(({ label, icon: Icon, onSelect, destructive }) => (
          <li key={label}>
            <button
              type="button"
              className={cn('active:bg-muted flex min-h-12 w-full items-center gap-gutter rounded-lg px-row py-group text-left', destructive && 'text-destructive')}
              onClick={() => {
                onOpenChange(false)
                onSelect()
              }}
            >
              <Icon className="size-5 shrink-0" />
              <span className="text-body font-bold">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}
