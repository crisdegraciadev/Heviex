// App routes: always build them from here, never with loose strings
export const paths = {
  home: '/',
  workout: '/workout',
  activeWorkout: '/workout/active',
  exercises: '/exercises',
  exercise: (id: string) => `/exercises/${encodeURIComponent(id)}`,
  exercisePattern: '/exercises/:id', // for <Route path>
  profile: '/profile',
}
