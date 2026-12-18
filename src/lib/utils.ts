import { createCn } from 'cn/config'

// cn with the index.css type scale registered: otherwise tailwind-merge takes "text-label" etc.
// for colors and drops them when combined with text-primary / text-muted-foreground
export const cn = createCn({
  extend: { classGroups: { 'font-size': [{ text: ['display', 'title', 'heading', 'body', 'small', 'control', 'label', 'micro'] }] } },
})
