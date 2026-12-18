import { createCn } from 'cn/config'

// cn with the index.css type scale registered: otherwise tailwind-merge takes "text-label" etc.
// for colors and drops them when combined with text-primary / text-muted-foreground
// Same for the spacing scale (gap-row, pb-section…): without it pb-0 wouldn't override pb-section
export const cn = createCn({
  extend: {
    classGroups: { 'font-size': [{ text: ['display', 'title', 'heading', 'body', 'small', 'control', 'label', 'micro'] }] },
    theme: { spacing: ['stack', 'row', 'group', 'gutter', 'section', 'block'] },
  },
})
