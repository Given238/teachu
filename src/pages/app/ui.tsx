import type { ReactNode } from 'react'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'

/** Panel heading (Fredoka 17px). */
export const h2 = 'm-0 font-heading text-[17px] font-semibold'

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="m-0 font-heading text-[28px] font-semibold">{title}</h1>
        {subtitle && <p className="mt-1.5 mb-0 text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function PanelHeader({ id, title, aside }: { id: string; title: string; aside?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id={id} className={h2}>
        {title}
      </h2>
      {aside && <span className="text-[13px] text-muted">{aside}</span>}
    </div>
  )
}

export function ErrorPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState title="Yah, datanya gagal dimuat" body="Cek koneksimu, lalu coba lagi ya." mood="shake">
      <Button onClick={onRetry}>Coba lagi</Button>
    </EmptyState>
  )
}
