import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { ButtonLink } from '../components/Button'
import { Logo } from '../components/Logo'
import { SocialButtons } from '../components/SocialButtons'
import { GROUP_NAME, INSTAGRAM_HANDLE, WHATSAPP_DISPLAY, instagramUrl, whatsappUrl } from '../lib/config'

const navLink = 'text-muted-2 no-underline hover:text-primary-dark'

function FullHeader() {
  return (
    <header className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Logo height={40} />
      <nav aria-label="Utama" className="flex flex-wrap items-center gap-[22px] text-base font-bold">
        <Link to="/tutors" className={navLink}>Tutor kami</Link>
        <Link to="/#cara" className={navLink}>Cara kerja</Link>
        <Link to="/#harga" className={navLink}>Harga</Link>
        <Link to="/app/resources" className={navLink}>Bank soal</Link>
        <ButtonLink to="/login">Masuk</ButtonLink>
      </nav>
    </header>
  )
}

function FullFooter() {
  return (
    <footer className="border-t-2 border-ink bg-blush px-5 pt-12 pb-8 sm:px-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="flex flex-[1_1_280px] flex-col gap-3">
            <img src="/logo.png" alt="teach'u" width={194} height={44} loading="lazy" className="h-11 w-auto self-start" />
            <p className="m-0 max-w-[320px] leading-relaxed text-muted-2">
              Bimbel tutor sebaya. Seru belajarnya, disiplin progresnya.
            </p>
          </div>
          <nav aria-label="Jelajahi" className="flex flex-[0_1_180px] flex-col gap-2.5">
            <strong className="font-heading text-lg">Jelajahi</strong>
            <Link to="/tutors" className="text-muted-2">Tutor kami</Link>
            <Link to="/app/resources" className="text-muted-2">Bank soal</Link>
            <Link to="/#harga" className="text-muted-2">Harga</Link>
            <Link to="/login" className="text-muted-2">Masuk</Link>
          </nav>
          <div className="flex flex-[1_1_320px] flex-col gap-3">
            <strong className="font-heading text-lg">Ngobrol sama kami</strong>
            <SocialButtons />
            <span className="text-muted-2">
              WA {WHATSAPP_DISPLAY} · IG @{INSTAGRAM_HANDLE}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t-2 border-dashed border-[#E4A9CB] pt-5 text-sm text-muted-2">
          <span>© 2026 teach'u · Proyek Kokurikuler {GROUP_NAME}</span>
          <span>Dibuat dengan semangat oleh pelajar, untuk pelajar.</span>
        </div>
      </div>
    </footer>
  )
}

function SlimFooter({ note }: { note: string }) {
  return (
    <footer className="border-t-2 border-ink bg-blush">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-6 font-bold sm:px-8">
        <span>{note}</span>
        <span className="flex gap-4">
          <a href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
        </span>
      </div>
    </footer>
  )
}

/** Scroll to #hash after client-side navigation (React Router doesn't do it). */
function useHashScroll() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash, pathname])
}

/**
 * Public pages.
 * - header: "full" = landing header with nav links; or pass your own (tutor list has search, booking has a back link)
 * - footer: "full" = landing footer with social buttons; "slim" = one-line pink strip with footerNote
 */
export function PublicLayout({
  header = 'full',
  footer = 'full',
  footerNote = 'Ada pertanyaan? Chat aja dulu.',
  children,
}: {
  header?: 'full' | ReactNode
  footer?: 'full' | 'slim'
  footerNote?: string
  children: ReactNode
}) {
  useHashScroll()
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col bg-cream font-body text-ink">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Langsung ke konten
      </a>
      {header === 'full' ? <FullHeader /> : header}
      <main id="konten" tabIndex={-1} key={pathname} className="page-in flex-1 outline-none">
        {children}
      </main>
      {footer === 'full' ? <FullFooter /> : <SlimFooter note={footerNote} />}
    </div>
  )
}

/** Bordered header used by the tutor list and booking pages. */
export function SlimHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b-2 border-ink">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-[18px] px-5 py-[22px] sm:px-8">
        <Logo height={40} />
        {children}
      </div>
    </header>
  )
}
