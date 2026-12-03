import { Link } from 'react-router'
import { cn } from '../lib/cn'

export function Logo({ height = 40, className }: { height?: number; className?: string }) {
  return (
    <Link to="/" aria-label="teach'u – beranda" className={cn('flex', className)}>
      <img src="/logo.png" alt="teach'u" style={{ height, width: 'auto' }} className="block" />
    </Link>
  )
}
