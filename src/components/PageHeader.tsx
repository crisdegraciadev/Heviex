import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Fixed page header; respects the notch area.
// With onBack it's a subpage: back button and smaller title (fits long names).
export default function PageHeader({
  title,
  eyebrow,
  action,
  onBack,
  className,
  children,
}: {
  title: string
  /** small mono line above the title, e.g. "Biblioteca · 887 ejercicios" */
  eyebrow?: ReactNode
  /** button to the right of the title, e.g. create */
  action?: ReactNode
  onBack?: () => void
  className?: string
  children?: ReactNode
}) {
  return (
    <header
      className={cn(
        // extra margin under the notch: iOS 26 blurs a strip slightly taller than the status bar
        'bg-background shrink-0 space-y-group px-gutter pt-[max(calc(env(safe-area-inset-top)+0.75rem),1rem)] pb-group',
        className,
      )}
    >
      <div className="flex items-end justify-between gap-group">
        {/* on subpages the back button goes on the left, centered against the title */}
        <div className="flex min-w-0 items-center">
          {onBack && (
            <Button variant="ghost" size="icon-lg" className="-ml-3 shrink-0" aria-label="Volver" onClick={onBack}>
              <ChevronLeft className="size-6" />
            </Button>
          )}
          <div className="min-w-0">
            {eyebrow && <p className="text-muted-foreground font-mono text-label uppercase">{eyebrow}</p>}
            <h1 className={onBack ? 'text-title' : 'text-display'}>{title}</h1>
          </div>
        </div>
        {action}
      </div>
      {children}
    </header>
  )
}
