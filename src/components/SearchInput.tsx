import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'

// App search box: base field with the ">" prompt in the accent
export default function SearchInput(props: ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <span aria-hidden className="text-primary pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-mono text-body font-bold">
        &gt;
      </span>
      <Input type="search" enterKeyHint="search" className="pl-9" {...props} />
    </div>
  )
}
