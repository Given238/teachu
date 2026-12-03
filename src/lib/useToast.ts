import { useCallback, useRef, useState } from 'react'

export type ToastMsg = { id: number; text: string; tone: 'ok' | 'error'; celebrate?: boolean }

/** Small toast queue (one at a time). celebrate = mascot jumps + confetti. */
export function useToast() {
  const [toast, setToast] = useState<ToastMsg | null>(null)
  const n = useRef(0)
  const show = useCallback((text: string, tone: ToastMsg['tone'] = 'ok', celebrate = false) => {
    n.current += 1
    setToast({ id: n.current, text, tone, celebrate })
  }, [])
  const clear = useCallback(() => setToast(null), [])
  return { toast, show, clear }
}
