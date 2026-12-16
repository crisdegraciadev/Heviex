import { createCn } from 'cn/config'

// cn con la escala tipográfica de index.css registrada: si no, tailwind-merge toma "text-label" etc.
// por colores y los elimina al combinarlos con text-primary / text-muted-foreground
export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: ['display', 'title', 'heading', 'body', 'small', 'control', 'label', 'micro'] }] } },
})
