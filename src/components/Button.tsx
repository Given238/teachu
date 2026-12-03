import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../lib/cn'

type Variant = 'primary' | 'outline' | 'ghost' | 'dark'
type Size = 'md' | 'lg'

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl font-extrabold no-underline ' +
  'cursor-pointer select-none transition-[translate,box-shadow,background-color] duration-100 ' +
  'disabled:cursor-not-allowed disabled:opacity-60'

const variants: Record<Variant, string> = {
  // Duolingo-style: 4px bottom shadow, pressing moves it down 2px
  primary:
    'bg-primary text-white shadow-[0_4px_0_var(--color-primary-dark)] hover:text-white ' +
    'active:translate-y-0.5 active:shadow-[0_2px_0_var(--color-primary-dark)]',
  outline:
    'bg-white text-ink border-2 border-ink shadow-[0_4px_0_var(--color-ink)] hover:text-ink ' +
    'active:translate-y-0.5 active:shadow-[0_2px_0_var(--color-ink)]',
  dark:
    'bg-ink text-white shadow-[0_4px_0_#000] hover:text-white ' +
    'active:translate-y-0.5 active:shadow-[0_2px_0_#000]',
  ghost: 'bg-transparent text-link hover:bg-blush hover:text-primary-dark',
}

const sizes: Record<Size, string> = {
  md: 'px-[22px] py-3 text-base',
  lg: 'px-[26px] py-[15px] text-[17px]',
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode }

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...rest} />
}

/** Same look as Button, rendered as a link. Internal paths use React Router; http(s) links open as normal anchors. */
export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: Common & { to: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const cls = cn(base, variants[variant], sizes[size], className)
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} className={cls} {...rest} />
  return <Link to={to} className={cls} {...rest} />
}
