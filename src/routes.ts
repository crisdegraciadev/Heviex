// Rutas de la app: construirlas siempre desde aquí, no con strings sueltos
export const paths = {
  home: '/',
  workout: '/entrenamiento',
  activeWorkout: '/entrenamiento/activo',
  exercises: '/ejercicios',
  exercise: (id: string) => `/ejercicios/${encodeURIComponent(id)}`,
  exercisePattern: '/ejercicios/:id', // para <Route path>
  profile: '/perfil',
}
