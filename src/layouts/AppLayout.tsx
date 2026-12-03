import { Suspense, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/context'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Logo } from '../components/Logo'
import { Mascot } from '../components/Mascot'
import { cn } from '../lib/cn'
import type { Role } from '../lib/types'

const NAV: { to: string; label: string; dot: string; end?: boolean; only?: Role }[] = [
  { to: '/app', label: 'Dashboard', dot: '#EC64B8', end: true },
  { to: '/app/lessons', label: 'Riwayat sesi', dot: '#EF4B4B' },
  { to: '/app/calendar', label: 'Kalender', dot: '#EDD33A' },
  { to: '/app/resources', label: 'Bank materi & soal', dot: '#52BBEA' },
  { to: '/tutors', label: 'Cari tutor', dot: '#6BD81E' },
  { to: '/app/tutor', label: 'Panel tutor', dot: '#BE6FE0', only: 'tutor' },
]

function PageLoading() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 rounded-[22px] border border-line bg-white px-6 py-12 text-center">
      <Mascot size={90} mood="idle" alt="" />
      <span className="font-bold text-muted">Bentar ya, halamannya lagi disiapin…</span>
    </div>
  )
}

/**
 * Signed-in area.
 * - md and up: white sidebar on the left, cream content on the right.
 * - below md: a top bar (logo + Keluar) with the menu as a horizontally scrolling row of pills.
 */
export function AppLayout() {
  const { profile, role, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [leaving, setLeaving] = useState(false)

  const detail =
    role === 'tutor'
      ? 'Tutor teach’u'
      : [profile?.grade && `Kelas ${profile.grade}`, profile?.school].filter(Boolean).join(' · ')

  async function logout() {
    setLeaving(true)
    await signOut()
    navigate('/login', { replace: true })
  }

  const logoutButton = (
    <button
      type="button"
      onClick={logout}
      disabled={leaving}
      className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border-0 bg-transparent px-4 text-left font-bold text-muted-2 hover:bg-blush hover:text-primary-dark disabled:opacity-60"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
        <path d="M10 17l-5-5 5-5M5 12h11" />
      </svg>
      {leaving ? 'Bentar…' : 'Keluar'}
    </button>
  )

  return (
    <div className="min-h-screen bg-cream font-body text-ink md:flex">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Langsung ke konten
      </a>
      <aside className="sticky top-0 z-30 flex flex-col gap-1 border-b border-line bg-white px-3 pt-3 pb-2 md:h-screen md:w-[248px] md:flex-none md:overflow-y-auto md:border-r md:border-b-0 md:px-4 md:py-6">
        <div className="flex items-center justify-between gap-2 md:block">
          <Logo height={34} className="self-start px-2 md:px-3.5 md:pb-5" />
          <div className="md:hidden">{logoutButton}</div>
        </div>
        <nav aria-label="Menu aplikasi" className="no-scrollbar -mx-3 overflow-x-auto px-3 md:mx-0 md:overflow-visible md:px-0">
          <ul className="m-0 flex list-none gap-1.5 p-0 md:flex-col md:gap-1">
            {NAV.filter((n) => !n.only || n.only === role).map((n) => (
              <li key={n.to} className="flex-none">
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 whitespace-nowrap no-underline md:py-[11px]',
                      isActive
                        ? 'bg-blush font-semibold text-nav-active hover:text-nav-active'
                        : 'font-bold text-muted-2 hover:bg-cream hover:text-ink max-md:border max-md:border-line',
                    )
                  }
                >
                  <span aria-hidden="true" className="size-3 flex-none rounded-full" style={{ background: n.dot }} />
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        {profile && (
          <div className="mt-6 hidden flex-col gap-0.5 rounded-2xl bg-cream p-3.5 text-sm md:flex">
            <strong>{profile.full_name}</strong>
            {detail && <span className="text-muted">{detail}</span>}
          </div>
        )}
        <div className="mt-2 hidden md:block">{logoutButton}</div>
      </aside>
      <main id="konten" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-6 md:p-8">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoading />}>
            <div key={pathname} className="page-in flex flex-col gap-6">
              <Outlet />
            </div>
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}
