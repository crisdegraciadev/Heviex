import { Dumbbell } from 'lucide-react'
import { imageUrl } from '@/features/exercises/labels'
import type { Exercise } from '@/types'

// Grayscale thumbnail; without a photo (e.g. custom exercises) → dashed slot with a dumbbell
export default function ExerciseThumb({ exercise }: { exercise: Exercise }) {
  return exercise.images[0] ? (
    <img
      src={imageUrl(exercise.images[0])}
      alt=""
      loading="lazy"
      className="bg-muted size-13 shrink-0 rounded-md object-cover contrast-105 grayscale"
    />
  ) : (
    <span className="bg-muted text-muted-foreground flex size-13 shrink-0 items-center justify-center rounded-md border border-dashed border-[#3A3A44]">
      <Dumbbell className="size-5" strokeWidth={1.8} />
    </span>
  )
}
