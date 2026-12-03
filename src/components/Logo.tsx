import { Link } from 'react-router'
import { cn } from '../lib/cn'

/** Width ÷ height of public/logo.png (lets the browser reserve space before it loads). */
const LOGO_RATIO = 4.41

export function Logo({ height = 40, className }: { height?: number; className?: string }) {
  return (
    <Link to="/" aria-label="teach'u – beranda" className={cn('flex', className)}>
      <img src="/logo.png" alt="" width={Math.round(height * LOGO_RATIO)} height={height} style={{ height, width: 'auto' }} className="block" />
    </Link>
  )
}
