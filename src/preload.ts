import { exercisesQuery } from '@/features/exercises/queries'
import { EQUIPMENT_ICONS, MUSCLE_ICONS, equipmentIconUrl, imageUrl, muscleIconUrl } from '@/features/exercises/labels'
import { queryClient } from '@/lib/queryClient'

const MAX_WAIT = 4000 // con red lenta, se abre igual: lo que falte carga después
const FIRST_THUMBS = 10 // miniaturas visibles al abrir la lista

const image = (src: string) => {
  const img = new Image()
  img.src = src
  return img.decode()
}

// Todo lo que la primera pantalla necesita, para abrir sin saltos (como una app nativa).
// Los datos van a la caché de TanStack Query: las pantallas los tienen desde el primer render.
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
  const exercises = queryClient
    .ensureQueryData(exercisesQuery)
    .then((list) =>
      Promise.allSettled(list.slice(0, FIRST_THUMBS).flatMap((e) => (e.images[0] ? [image(imageUrl(e.images[0]))] : []))),
    )
  return Promise.race([Promise.allSettled([...fonts, ...icons, exercises]), new Promise((r) => setTimeout(r, MAX_WAIT))])
}

// Quita la pantalla de arranque de index.html con un fundido
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  splash.classList.add('hide')
  splash.addEventListener('transitionend', () => splash.remove(), { once: true })
}
