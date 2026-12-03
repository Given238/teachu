import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

/** Pink ribbon with a notched right edge. */
export function PriceTag({ size = 'md', children }: { size?: 'md' | 'lg'; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-block self-start bg-brand-pink text-ink',
        size === 'md' && 'py-1.5 pr-5 pl-2.5 font-extrabold',
        size === 'lg' && 'py-1.5 pr-7 pl-3 font-heading text-[26px] font-bold',
      )}
      style={{ clipPath: 'polygon(0 0, 100% 0, 88% 50%, 100% 100%, 0 100%)' }}
    >
      {children}
    </span>
  )
}
