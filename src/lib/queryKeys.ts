// Every TanStack Query cache key of the app, in one place: a mutation invalidates by these, never by literals.
// A prefix invalidates everything under it (keys.history.all → the history of every exercise).
export const keys = {
  exercises: ['exercises'] as const,
  notes: (exerciseId: string) => ['notes', exerciseId] as const,
  history: {
    all: ['history'] as const,
    exercise: (exerciseId: string) => ['history', exerciseId] as const,
  },
  routines: ['routines'] as const,
  workouts: ['workouts'] as const,
}
