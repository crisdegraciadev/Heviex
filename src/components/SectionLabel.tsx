import type { ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

// App section title: mono, uppercase, gray
export default function SectionLabel({
  as: Tag = 'h3',
  className,
  children,
}: {
  as?: ElementType
  className?: string
  children: ReactNode
}) {
  return <Tag className={cn('text-muted-foreground mb-group block font-mono text-label uppercase', className)}>{children}</Tag>
}
