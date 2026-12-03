import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Mascot } from './Mascot'

type Props = {
  children: ReactNode
  /** full = whole-page fallback (top level); inline = card inside the app layout */
  variant?: 'full' | 'inline'
}

/** Catches render errors so a crash shows a friendly page instead of a blank screen. */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[teach'u] halaman crash:", error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    const full = this.props.variant === 'full'
    return (
      <div
        role="alert"
        className={
          full
            ? 'flex min-h-screen flex-col items-center justify-center gap-5 bg-cream px-6 text-center font-body text-ink'
            : 'flex flex-col items-center gap-4 rounded-[22px] border-[3px] border-dashed border-[#E4A9CB] bg-white px-6 py-12 text-center'
        }
      >
        <Mascot size={full ? 140 : 110} mood="shake" alt="" />
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 font-heading text-[28px] font-bold">Waduh, ada yang error nih</h1>
          <p className="m-0 max-w-[420px] text-muted-2">
            Bukan salahmu kok. Coba muat ulang halamannya. Kalau masih error, kabarin tim teach'u, ya.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-11 cursor-pointer rounded-2xl border-0 bg-primary px-[22px] py-3 font-extrabold text-white shadow-[0_4px_0_var(--color-primary-dark)] active:translate-y-0.5 active:shadow-[0_2px_0_var(--color-primary-dark)]"
          >
            Muat ulang
          </button>
          <a
            href="/"
            className="inline-flex min-h-11 items-center rounded-2xl border-2 border-ink bg-white px-[22px] py-3 font-extrabold text-ink no-underline shadow-[0_4px_0_var(--color-ink)] hover:text-ink"
          >
            Ke beranda
          </a>
        </div>
      </div>
    )
  }
}
