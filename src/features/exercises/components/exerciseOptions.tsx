import { createElement } from 'react'
import type { OptionGroup } from '@/components/OptionGrid'
import { EQUIPMENT, EQUIPMENT_ICONS, MUSCLES, MUSCLE_GROUPS, MUSCLE_ICONS, equipmentIconUrl, muscleIconUrl } from '@/features/exercises/labels'

const byLabel = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label)

// tint: pasa el resaltado naranja de RepDB al acento (recolorear está permitido por su licencia)
function IconImg({ src, tint }: { src: string; tint?: boolean }) {
  return <img src={src} alt="" className={tint ? 'size-full object-contain hue-rotate-[240deg] saturate-[.7]' : 'size-full object-contain p-1'} />
}

export const EQUIPMENT_OPTION_GROUPS: OptionGroup[] = [
  {
    options: Object.entries(EQUIPMENT)
      .map(([value, label]) => {
        const icon = EQUIPMENT_ICONS[value]
        return { value, label, icon: typeof icon === 'string' ? <IconImg src={equipmentIconUrl(icon)} /> : createElement(icon) }
      })
      .sort(byLabel),
  },
]

export const MUSCLE_OPTION_GROUPS: OptionGroup[] = MUSCLE_GROUPS.map((g) => ({
  label: g.label,
  options: g.muscles
    .map((m) => ({ value: m, label: MUSCLES[m], icon: <IconImg src={muscleIconUrl(MUSCLE_ICONS[m])} tint /> }))
    .sort(byLabel),
}))
