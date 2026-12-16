import type { ReactNode } from 'react'

// Cabecera fija de las páginas con pestañas; respeta la zona del notch
export default function PageHeader({
  title,
  eyebrow,
  action,
  children,
}: {
  title: string
  /** línea pequeña en mono sobre el título, p. ej. "Biblioteca · 887 ejercicios" */
  eyebrow?: ReactNode
  /** botón a la derecha del título, p. ej. crear */
  action?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="bg-background sticky top-0 z-10 -mx-4 space-y-3 px-4 pt-[max(calc(env(safe-area-inset-top)+0.25rem),1rem)] pb-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="text-muted-foreground font-mono text-[11px] tracking-[.08em] uppercase">{eyebrow}</p>}
          <h1 className="text-[32px] leading-tight font-extrabold tracking-tight">{title}</h1>
        </div>
        {action}
      </div>
      {children}
    </header>
  )
}
