import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Cabecera fija de página; respeta la zona del notch.
// Con onBack es una subpágina: botón de volver y título más pequeño (admite nombres largos).
export default function PageHeader({
  title,
  eyebrow,
  action,
  onBack,
  className,
  children,
}: {
  title: string
  /** línea pequeña en mono sobre el título, p. ej. "Biblioteca · 887 ejercicios" */
  eyebrow?: ReactNode
  /** botón a la derecha del título, p. ej. crear */
  action?: ReactNode
  onBack?: () => void
  className?: string
  children?: ReactNode
}) {
  return (
    <header
      className={cn(
        // margen extra bajo el notch: iOS 26 desenfoca una franja algo más alta que la barra de estado
        'bg-background shrink-0 space-y-3 px-4 pt-[max(calc(env(safe-area-inset-top)+0.75rem),1rem)] pb-3',
        className,
      )}
    >
      <div className="flex items-end justify-between gap-3">
        {/* en subpáginas el botón de volver va a la izquierda, centrado respecto al título */}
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
