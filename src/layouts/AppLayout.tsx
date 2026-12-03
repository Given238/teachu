import { Suspense, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth/context'
import { Logo } from '../components/Logo'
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

/** Signed-in area: white sidebar (stacks on top on narrow screens) + cream content. */
export function AppLayout() {
  const { profile, role, signOut } = useAuth()
  const navigate = useNavigate()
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

  return (
    <div className="flex min-h-screen flex-wrap bg-cream font-body text-ink">
      <aside className="flex flex-[1_1_220px] flex-col gap-1 border-r border-line bg-white px-4 py-6">
        <Logo height={34} className="self-start px-3.5 pb-5" />
        <nav aria-label="Menu aplikasi" className="flex flex-col gap-1">
          {NAV.filter((n) => !n.only || n.only === role).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-full px-4 py-[11px] no-underline',
                  isActive
                    ? 'bg-blush font-semibold text-nav-active hover:text-nav-active'
                    : 'font-bold text-muted-2 hover:bg-cream hover:text-ink',
                )
              }
            >
              <span aria-hidden="true" className="size-3 flex-none rounded-full" style={{ background: n.dot }} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        {profile && (
          <div className="mt-6 flex flex-col gap-0.5 rounded-2xl bg-cream p-3.5 text-sm">
            <strong>{profile.full_name}</strong>
            {detail && <span className="text-muted">{detail}</span>}
          </div>
        )}
        <button
          type="button"
          onClick={logout}
          disabled={leaving}
          className="mt-2 flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border-0 bg-transparent px-4 text-left font-bold text-muted-2 hover:bg-blush hover:text-primary-dark disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l-5-5 5-5M5 12h11" />
          </svg>
          {leaving ? 'Bentar…' : 'Keluar'}
        </button>
      </aside>
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 p-8">
        <Suspense fallback={<div aria-hidden="true" className="h-64 animate-pulse rounded-[22px] border border-line bg-white" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
