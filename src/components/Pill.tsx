import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

/** Static rounded label. Pass any background colour. */
export function Pill({
  bg = '#FFE4F2',
  color = '#2A1A24',
  size = 'sm',
  className,
  children,
}: {
  bg?: string
  color?: string
  size?: 'xs' | 'sm' | 'md'
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-extrabold whitespace-nowrap',
        size === 'xs' && 'px-2 py-1 text-xs',
        size === 'sm' && 'px-2.5 py-1 text-xs',
        size === 'md' && 'px-3 py-[5px] text-[13px]',
        className,
      )}
      style={{ background: bg, color }}
    >
      {children}
    </span>
  )
}

/**
 * Toggle chip for filters.
 * - soft: selected = white with ink border (tutor list filters)
 * - dark: selected = ink background (bank soal tabs)
 */
export function Chip({
  selected = false,
  tone = 'soft',
  className,
  ...rest
}: { selected?: boolean; tone?: 'soft' | 'dark' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'min-h-11 cursor-pointer rounded-full border-2 px-[18px] font-bold text-ink',
        tone === 'soft' && (selected ? 'border-ink bg-white' : 'border-transparent bg-transparent hover:bg-white/60'),
        tone === 'dark' && (selected ? 'border-ink bg-ink text-white' : 'border-ink bg-white'),
        className,
      )}
      {...rest}
    />
  )
}
