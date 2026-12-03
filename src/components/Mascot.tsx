import { cn } from '../lib/cn'

export type MascotMood = 'idle' | 'jump' | 'wiggle' | 'shake' | 'think'

/**
 * The rainbow mascot.
 * - idle: bobs up and down (wiggles on hover)
 * - jump: squash & stretch, for wins (score up, streak)
 * - wiggle: still, wiggles on hover
 * - shake: exam panic (H-3 and below)
 * - think: head tilted, with a "?" thought bubble (empty search results)
 * All motion is switched off under prefers-reduced-motion.
 */
export function Mascot({
  size = 140,
  mood = 'idle',
  alt = "Maskot teach'u",
  className,
}: {
  size?: number
  mood?: MascotMood
  /** Pass "" when the mascot is decorative. */
  alt?: string
  className?: string
}) {
  const img = (
    <img
      src="/mascot/mascot.png"
      alt={alt}
      width={size}
      height={Math.round(size * 1.03)}
      decoding="async"
      style={{ width: size, height: 'auto' }}
      className={cn('block', `mascot-${mood}`, mood !== 'think' && className)}
      draggable={false}
    />
  )
  if (mood !== 'think') return img
  return (
    <span className={cn('relative inline-block', className)}>
      {img}
      <span
        aria-hidden="true"
        className="mascot-bubble absolute -top-1 -right-3 flex items-center justify-center rounded-full border-2 border-ink bg-white font-heading font-bold text-ink"
        style={{ width: size * 0.3, height: size * 0.3, fontSize: size * 0.18 }}
      >
        ?
      </span>
    </span>
  )
}
