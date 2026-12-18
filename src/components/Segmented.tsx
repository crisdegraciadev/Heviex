import { cn } from '@/lib/utils'

// Segmented control (one of a few views): muted track, the selected item raised. 44px tall
export default function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('bg-muted grid h-11 auto-cols-fr grid-flow-col gap-stack rounded-lg p-stack', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={cn(
            'rounded-md font-mono text-control uppercase',
            o.value === value ? 'bg-background text-foreground' : 'text-muted-foreground',
          )}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
