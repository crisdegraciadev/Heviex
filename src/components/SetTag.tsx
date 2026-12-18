import { cn } from '@/lib/utils'

// Set number as a tag in set tables (routine detail, exercise history). `accent`: approach set "A" or the best set
export default function SetTag({ label, accent }: { label: string; accent?: boolean }) {
  return (
    <span
      className={cn(
        'grid size-7 place-items-center rounded-md font-mono text-small',
        accent ? 'bg-primary/15 text-primary font-bold' : 'bg-muted text-muted-foreground'
      )}
    >
      {label}
    </span>
  )
}
