import type { ReactNode } from 'react'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'

// Hoja inferior única de la app: selectores, detalles, buscadores…
export default function BottomSheet({
  open,
  onOpenChange,
  title,
  header,
  tall,
  footer,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** contenido fijo bajo el título (p. ej. un buscador) */
  header?: ReactNode
  /** casi pantalla completa, para listas largas o detalles */
  tall?: boolean
  /** acciones fijas abajo (p. ej. "Eliminar filtros" / "Mostrar resultados") */
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent
        className={cn(
          'group/sheet mx-auto max-w-lg data-[vaul-drawer-direction=bottom]:max-h-[92dvh]',
          tall && 'h-[92dvh]',
        )}
      >
        <DrawerHeader className="gap-3 border-b">
          <DrawerTitle className="text-heading">{title}</DrawerTitle>
          {header}
        </DrawerHeader>
        <div className={cn('min-h-0 flex-1 overflow-y-auto px-4 pt-4', footer ? 'pb-4' : 'pb-[max(env(safe-area-inset-bottom),1rem)]')}>
          {children}
        </div>
        {/* con un campo enfocado el teclado tapa la barra de inicio: sobra el margen de la zona segura */}
        {footer && (
          <div className="flex gap-3 border-t px-4 pt-3 pb-[max(env(safe-area-inset-bottom),1rem)] group-has-[:is(input,textarea):focus]/sheet:pb-3">
            {footer}
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
