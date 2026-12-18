import { useSyncExternalStore } from 'react'
import type { Workout } from '@/types'

// The workout in progress lives only on the device (like in Hevy): it survives iOS killing the PWA.
const KEY = 'heviex.activeWorkout'
const listeners = new Set<() => void>()
let current: Workout | null = JSON.parse(localStorage.getItem(KEY) ?? 'null')

export function setActiveWorkout(next: Workout | null | ((w: Workout) => Workout)) {
  current = typeof next === 'function' ? (current && next(current)) : next
  if (current) localStorage.setItem(KEY, JSON.stringify(current))
  else localStorage.removeItem(KEY)
  listeners.forEach((l) => l())
}

export const getActiveWorkout = () => current

export function useActiveWorkout() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
  )
}
