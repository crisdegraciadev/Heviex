import { imageUrl } from '@/features/exercises/labels'
import { cn } from '@/lib/utils'
import type { Exercise } from '@/types'

// Fotos del ejercicio alternando inicio ↔ final (animación CSS .animate-pose). Nada si no tiene fotos.
export default function ExercisePoses({ exercise, className }: { exercise: Exercise; className?: string }) {
  const [start, end] = exercise.images
  if (!start) return null
  return (
    <div className={cn('bg-muted relative aspect-[3/2] overflow-hidden rounded-lg', className)}>
      <img src={imageUrl(start)} alt="Posición inicial" className="absolute inset-0 size-full object-cover" />
      {end && <img src={imageUrl(end)} alt="Posición final" className="animate-pose absolute inset-0 size-full object-cover" />}
    </div>
  )
}
