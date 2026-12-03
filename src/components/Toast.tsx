import confetti from 'canvas-confetti'
import { useEffect } from 'react'
import type { ToastMsg } from '../lib/useToast'
import { cn } from '../lib/cn'
import { Mascot } from './Mascot'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Toast({ toast, onDone }: { toast: ToastMsg | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return
    if (toast.celebrate && !reducedMotion()) {
      const colors = ['#EF4B4B', '#EDD33A', '#6BD81E', '#52BBEA', '#BE6FE0', '#EC64B8']
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.75 }, colors, disableForReducedMotion: true })
      setTimeout(() => confetti({ particleCount: 60, spread: 110, origin: { y: 0.7 }, colors, disableForReducedMotion: true }), 180)
    }
    const t = setTimeout(onDone, toast.celebrate ? 4200 : 2800)
    return () => clearTimeout(t)
  }, [toast, onDone])

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          className={cn(
            'toast-in pointer-events-auto flex max-w-[460px] items-center gap-3 rounded-2xl border-2 border-ink px-4 py-3 font-bold shadow-[4px_4px_0_var(--color-ink)]',
            toast.tone === 'ok' ? 'bg-white text-ink' : 'bg-[#FFE1E1] text-ink',
          )}
        >
          {toast.celebrate ? (
            <Mascot size={64} mood="jump" alt="" />
          ) : (
            <span aria-hidden="true" className={cn('flex size-7 flex-none items-center justify-center rounded-full text-white', toast.tone === 'ok' ? 'bg-success' : 'bg-[#B91C1C]')}>
              {toast.tone === 'ok' ? '✓' : '!'}
            </span>
          )}
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={onDone}
            aria-label="Tutup notifikasi"
            className="ml-1 size-8 flex-none cursor-pointer rounded-full border-0 bg-transparent text-lg text-muted hover:bg-cream"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
