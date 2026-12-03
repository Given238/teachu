import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Mascot, type MascotMood } from './Mascot'

export function EmptyState({
  title,
  body,
  mood = 'wiggle',
  compact = false,
  children,
}: {
  title: string
  body?: string
  mood?: MascotMood
  /** Smaller version for use inside a dashboard panel. */
  compact?: boolean
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-[22px] border-[3px] border-dashed border-[#E4A9CB] bg-white text-center',
        compact ? 'gap-3 px-4 py-6' : 'gap-4 px-6 py-10',
      )}
    >
      <Mascot size={compact ? 72 : 110} mood={mood} alt="" />
      <div className="flex flex-col gap-1">
        <strong className={cn('font-heading', compact ? 'text-lg' : 'text-[22px]')}>{title}</strong>
        {body && <span className="max-w-[420px] text-muted-2">{body}</span>}
      </div>
      {children && <div className="flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
