import type { ReactNode } from 'react'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'

// The app's single bottom sheet: pickers, details, searches…
export default function BottomSheet({
  open,
  onOpenChange,
  title,
  header,
  tall,
  hideTitle,
  footer,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** fixed content below the title (e.g. a search box) */
  header?: ReactNode
  /** almost full screen, for long lists or details */
  tall?: boolean
  /** menus: no visible header (the title stays for screen readers) */
  hideTitle?: boolean
  /** fixed actions at the bottom (e.g. "Eliminar filtros" / "Mostrar resultados") */
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className={cn('group/sheet mx-auto max-w-lg data-[vaul-drawer-direction=bottom]:max-h-[92dvh]', tall && 'h-[92dvh]')}>
        {hideTitle ? (
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
        ) : (
          <DrawerHeader className="gap-group border-b">
            <DrawerTitle className="text-heading">{title}</DrawerTitle>
            {header}
          </DrawerHeader>
        )}
        <div
          className={cn(
            'min-h-0 flex-1 overflow-y-auto px-gutter pt-section',
            footer ? 'pb-section' : 'pb-[max(env(safe-area-inset-bottom),1rem)]',
          )}
        >
          {children}
        </div>
        {/* with a focused field the keyboard covers the home bar: the safe-area margin is not needed */}
        {footer && (
          <div className="flex gap-row border-t px-gutter pt-group pb-[max(env(safe-area-inset-bottom),1rem)] group-has-[:is(input,textarea):focus]/sheet:pb-group">
            {footer}
          </div>
        )}
      </DrawerContent>
    </Drawer>
  )
}
