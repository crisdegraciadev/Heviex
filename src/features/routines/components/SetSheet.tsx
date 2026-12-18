import { Check, Trash2 } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const TYPES = [
  { warmup: false, badge: '1', label: 'Serie normal', hint: 'Cuenta en la numeración' },
  { warmup: true, badge: 'A', label: 'Serie de aproximación', hint: 'Calentamiento antes de las series efectivas' },
]

// Sheet opened from a set number: choose its type (normal / approach) or delete it
export default function SetSheet({
  open,
  onOpenChange,
  warmup,
  onType,
  onDelete,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  warmup: boolean
  onType: (warmup: boolean) => void
  onDelete: () => void
}) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Selecciona el tipo de serie"
      footer={
        <Button variant="destructive" size="lg" className="flex-1" onClick={onDelete}>
          <Trash2 /> Eliminar serie
        </Button>
      }
    >
      <ul className="space-y-row">
        {TYPES.map((t) => {
          const selected = t.warmup === warmup
          return (
            <li key={t.label}>
              <button
                type="button"
                aria-pressed={selected}
                className={cn('flex w-full items-center gap-group rounded-lg px-row py-group text-left', selected && 'bg-primary/10')}
                onClick={() => onType(t.warmup)}
              >
                <span
                  className={cn(
                    'bg-muted flex size-10 shrink-0 items-center justify-center rounded-md font-mono text-body font-bold',
                    t.warmup && 'text-primary',
                  )}
                >
                  {t.badge}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-body block font-bold">{t.label}</span>
                  <span className="text-muted-foreground block text-small">{t.hint}</span>
                </span>
                {selected && <Check className="text-primary size-5 shrink-0" />}
              </button>
            </li>
          )
        })}
      </ul>
    </BottomSheet>
  )
}
