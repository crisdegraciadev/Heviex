// App routes: always build them from here, never with loose strings
export const paths = {
  home: '/',
  workout: '/workout',
  activeWorkout: '/workout/active',
  newRoutine: '/workout/routines/new',
  routine: (id: string) => `/workout/routines/${encodeURIComponent(id)}`,
  routinePattern: '/workout/routines/:id',
  editRoutine: (id: string) => `/workout/routines/${encodeURIComponent(id)}/edit`,
  editRoutinePattern: '/workout/routines/:id/edit',
  exercises: '/exercises',
  exercise: (id: string) => `/exercises/${encodeURIComponent(id)}`,
  exercisePattern: '/exercises/:id', // for <Route path>
  profile: '/profile',
}
