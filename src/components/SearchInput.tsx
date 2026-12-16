import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'

// Buscador de la app: campo base con el prompt ">" en el acento
export default function SearchInput(props: ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <span aria-hidden className="text-primary pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-[15px] font-bold">
        &gt;
      </span>
      <Input type="search" enterKeyHint="search" className="pl-9" {...props} />
    </div>
  )
}
