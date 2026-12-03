import type { ReactNode } from 'react'
import { Mascot, type MascotMood } from './Mascot'

export function EmptyState({
  title,
  body,
  mood = 'wiggle',
  children,
}: {
  title: string
  body?: string
  mood?: MascotMood
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-[22px] border-[3px] border-dashed border-[#E4A9CB] bg-white px-6 py-10 text-center">
      <Mascot size={110} mood={mood} alt="" />
      <div className="flex flex-col gap-1">
        <strong className="font-heading text-[22px]">{title}</strong>
        {body && <span className="max-w-[420px] text-muted-2">{body}</span>}
      </div>
      {children && <div className="flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}
