import { cn } from '../lib/cn'

export type MascotMood = 'idle' | 'jump' | 'wiggle' | 'shake'

/**
 * The rainbow mascot.
 * - idle: bobs up and down (wiggles on hover)
 * - jump: squash & stretch, for wins (score up, streak)
 * - wiggle: still, wiggles on hover
 * - shake: exam panic (H-3 and below)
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
  return (
    <img
      src="/mascot/mascot.png"
      alt={alt}
      width={size}
      style={{ width: size, height: 'auto' }}
      className={cn('block', `mascot-${mood}`, className)}
      draggable={false}
    />
  )
}
