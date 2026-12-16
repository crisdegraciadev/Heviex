import { useEffect, useState } from 'react'
import { Cylinder, Ellipsis, PersonStanding, type LucideIcon } from 'lucide-react'
import { createExercise, listExercises, type NewExercise } from '@/api'
import { normalize } from '@/lib/format'
import type { Exercise } from '@/types'

// ponytail: imágenes servidas desde el repo de GitHub; pasarlas a Supabase Storage al migrar
export const imageUrl = (path: string) =>
  `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${path}`

export const MUSCLES: Record<string, string> = {
  abdominals: 'Abdominales', abductors: 'Abductores', adductors: 'Aductores', biceps: 'Bíceps',
  calves: 'Gemelos', chest: 'Pecho', forearms: 'Antebrazos', glutes: 'Glúteos', hamstrings: 'Isquios',
  lats: 'Dorsales', 'lower back': 'Lumbares', 'middle back': 'Espalda media', neck: 'Cuello',
  quadriceps: 'Cuádriceps', shoulders: 'Hombros', traps: 'Trapecios', triceps: 'Tríceps',
}

export const EQUIPMENT: Record<string, string> = {
  'body only': 'Peso corporal', barbell: 'Barra', dumbbell: 'Mancuernas', cable: 'Polea', machine: 'Máquina',
  kettlebells: 'Kettlebell', bands: 'Bandas', 'medicine ball': 'Balón medicinal', 'exercise ball': 'Fitball',
  'foam roll': 'Foam roller', 'e-z curl bar': 'Barra Z', other: 'Otro',
}

// Iconos de RepDB (licencia gratuita con crédito visible: ver Perfil). En public/icons/.
// Sin equivalente en RepDB → icono de lucide.
export const EQUIPMENT_ICONS: Record<string, string | LucideIcon> = {
  'body only': PersonStanding, barbell: 'barbell', dumbbell: 'dumbbell', 'e-z curl bar': 'ez-bar',
  cable: 'cable', machine: 'chest-press-machine', kettlebells: 'kettlebell', bands: 'resistance-band',
  'medicine ball': 'medicine-ball', 'exercise ball': 'stability-ball', 'foam roll': Cylinder, other: Ellipsis,
}
export const equipmentIconUrl = (name: string) => `/icons/equipment/${name}.webp`

export const MUSCLE_ICONS: Record<string, string> = {
  abdominals: 'rectus-abdominis', abductors: 'abductors', adductors: 'adductors', biceps: 'biceps-brachii',
  calves: 'gastrocnemius', chest: 'pectoralis-major', forearms: 'forearm-flexors', glutes: 'gluteus-maximus',
  hamstrings: 'hamstrings', lats: 'latissimus-dorsi', 'lower back': 'erector-spinae', 'middle back': 'rhomboids',
  neck: 'trapezius', // RepDB no tiene cuello; el trapecio es lo más cercano
  quadriceps: 'quadriceps', shoulders: 'lateral-deltoid', traps: 'trapezius', triceps: 'triceps-brachii',
}
export const muscleIconUrl = (name: string) => `/icons/muscles/${name}.webp`

export const MUSCLE_GROUPS: { label: string; muscles: string[] }[] = [
  { label: 'Tren superior', muscles: ['abdominals', 'biceps', 'chest', 'forearms', 'lats', 'lower back', 'middle back', 'neck', 'shoulders', 'traps', 'triceps'] },
  { label: 'Tren inferior', muscles: ['abductors', 'adductors', 'calves', 'glutes', 'hamstrings', 'quadriceps'] },
]

export const LEVELS: Record<string, string> = { beginner: 'Principiante', intermediate: 'Intermedio', expert: 'Avanzado' }

// Avisa a los useExercises montados cuando cambia la lista (p. ej. al crear un custom)
const listeners = new Set<() => void>()

export async function addCustomExercise(input: NewExercise) {
  const exercise = await createExercise(input)
  listeners.forEach((l) => l())
  return exercise
}

// Última lista cargada: con la precarga del arranque, useExercises la tiene desde el primer render
let snapshot: Exercise[] | null = null
export const loadExercises = () => listExercises().then((list) => (snapshot = list))

/** null mientras carga (solo si no se precargó) */
export function useExercises() {
  const [list, setList] = useState<Exercise[] | null>(snapshot)
  useEffect(() => {
    const load = () => void loadExercises().then(setList, console.error)
    load()
    listeners.add(load)
    return () => void listeners.delete(load)
  }, [])
  return list
}

/** búsqueda por nombre o músculo (en español), sin tildes */
export const matchesQuery = (e: Exercise, query: string) =>
  normalize(`${e.name} ${e.primaryMuscles.map((m) => MUSCLES[m]).join(' ')}`).includes(normalize(query))
