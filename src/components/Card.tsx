import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../lib/cn'

type CardProps = {
  as?: 'div' | 'section' | 'article' | 'aside' | 'li'
  /** 22px (panels) or 28px (hero cards) */
  radius?: 'md' | 'lg'
  /** none, 1px cream border (panels) or 2px cream border (hero) */
  border?: 'none' | 'thin' | 'thick'
  children: ReactNode
} & HTMLAttributes<HTMLElement>

export function Card({ as: Tag = 'div', radius = 'md', border = 'thin', className, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        'bg-white',
        radius === 'lg' ? 'rounded-[28px]' : 'rounded-[22px]',
        border === 'thin' && 'border border-line',
        border === 'thick' && 'border-2 border-line',
        className,
      )}
      {...rest}
    />
  )
}

type GumroadProps = {
  /** When set, the whole card is a link and lifts on hover. */
  to?: string
  /** Lift on hover even without a link. */
  interactive?: boolean
  /** Permanent offset shadow (booking panel). */
  raised?: boolean
  className?: string
  children: ReactNode
}

const gumroadBase = 'flex flex-col rounded-[6px] border-2 border-ink bg-white text-ink no-underline'
const lift =
  'transition-[translate,box-shadow] duration-150 ease-out hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_var(--color-ink)] hover:text-ink'

export function GumroadCard({ to, interactive, raised, className, children }: GumroadProps) {
  const cls = cn(gumroadBase, (to || interactive) && lift, raised && 'shadow-[6px_6px_0_var(--color-ink)]', className)
  if (to)
    return (
      <Link to={to} className={cls}>
        {children}
      </Link>
    )
  return <div className={cls}>{children}</div>
}
