import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Estructura de toda pantalla: cabecera fija arriba y SOLO el contenido con scroll (como una app nativa).
// El documento nunca hace scroll (ver index.css): así iOS no desplaza la barra de pestañas ni pinta la barra
// de scroll sobre la cabecera. Para leer/mover el scroll de la página: `pageScroller()`.
export default function Page({ header, children, className }: { header: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-lg flex-col">
      {header}
      <div data-page-scroll className={cn(// fondo opaco: iOS elige el color de la barra de scroll por el fondo del contenedor (transparente → barra oscura)
        'bg-background min-h-0 flex-1 overflow-y-auto overscroll-contain px-4', className)}>
        {children}
      </div>
    </div>
  )
}

/** Contenedor con scroll de la página visible */
export const pageScroller = () => document.querySelector<HTMLElement>('[data-page-scroll]')
