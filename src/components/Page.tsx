import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Structure of every screen: fixed header on top and ONLY the content scrolls (like a native app).
// The document never scrolls (see index.css): so iOS doesn't shift the tab bar or draw the scrollbar
// over the header. To read/move the page scroll: `pageScroller()`.
export default function Page({ header, children, className }: { header: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className="mx-auto flex h-full w-full max-w-lg flex-col">
      {header}
      <div
        data-page-scroll
        className={cn(
          // opaque background: iOS picks the scrollbar color from the container background (transparent → dark bar)
          'bg-background min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Scroll container of the visible page */
export const pageScroller = () => document.querySelector<HTMLElement>('[data-page-scroll]')
