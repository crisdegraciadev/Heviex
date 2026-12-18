import { startSession } from '@/api/auth'
import { exercisesQuery } from '@/features/exercises/queries'
import { EQUIPMENT_ICONS, MUSCLE_ICONS, equipmentIconUrl, imageUrl, muscleIconUrl } from '@/features/exercises/labels'
import { queryClient } from '@/lib/queryClient'

const MAX_WAIT = 4000 // on a slow network it opens anyway: whatever is missing loads later
const FIRST_THUMBS = 10 // thumbnails visible when the list opens

const image = (src: string) => {
  const img = new Image()
  img.src = src
  return img.decode()
}

// Everything the first screen needs, to open without jumps (like a native app).
// Data goes into the TanStack Query cache: screens have it from the first render.
export function preloadApp() {
  const fonts = [
    '400 1em "Plus Jakarta Sans Variable"',
    '700 1em "Plus Jakarta Sans Variable"',
    '800 1em "Plus Jakarta Sans Variable"',
    '400 1em "JetBrains Mono Variable"',
    '700 1em "JetBrains Mono Variable"',
  ].map((f) => document.fonts.load(f))
  const icons = [
    ...Object.values(MUSCLE_ICONS).map(muscleIconUrl),
    ...Object.values(EQUIPMENT_ICONS)
      .filter((i) => typeof i === 'string')
      .map(equipmentIconUrl),
  ].map(image)
  // session before data (custom exercises belong to the user)
  const exercises = startSession()
    .catch(() => {}) // offline: opens anyway with whatever is available
    .then(() => queryClient.ensureQueryData(exercisesQuery))
    .then((list) => Promise.allSettled(list.slice(0, FIRST_THUMBS).flatMap((e) => (e.images[0] ? [image(imageUrl(e.images[0]))] : []))))
  return Promise.race([Promise.allSettled([...fonts, ...icons, exercises]), new Promise((r) => setTimeout(r, MAX_WAIT))])
}

// Fades out the index.html splash screen
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  splash.classList.add('hide')
  splash.addEventListener('transitionend', () => splash.remove(), { once: true })
}
