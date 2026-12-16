import type { ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Título de sección de la app: mono, mayúsculas, gris
export default function SectionLabel({
  as: Tag = 'h3',
  className,
  children,
}: {
  as?: ElementType
  className?: string
  children: ReactNode
}) {
  return <Tag className={cn('text-muted-foreground mb-3 block font-mono text-label uppercase', className)}>{children}</Tag>
}
