import { useSyncExternalStore } from 'react'
import type { Workout } from '@/types'

// El entreno en curso vive solo en el dispositivo (como en Hevy): sobrevive a que iOS mate la PWA.
const KEY = 'heviex.activeWorkout'
const listeners = new Set<() => void>()
let current: Workout | null = JSON.parse(localStorage.getItem(KEY) ?? 'null')

export function setActiveWorkout(next: Workout | null | ((w: Workout) => Workout)) {
  current = typeof next === 'function' ? (current && next(current)) : next
  if (current) localStorage.setItem(KEY, JSON.stringify(current))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export function useActiveWorkout() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
  )
}
