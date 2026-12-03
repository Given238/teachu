import { NavLink, Outlet } from 'react-router'
import { Logo } from '../components/Logo'
import { cn } from '../lib/cn'

const NAV = [
  { to: '/app', label: 'Dashboard', dot: '#EC64B8', end: true },
  { to: '/app/lessons', label: 'Riwayat sesi', dot: '#EF4B4B' },
  { to: '/app/calendar', label: 'Kalender', dot: '#EDD33A' },
  { to: '/app/resources', label: 'Bank materi & soal', dot: '#52BBEA' },
  { to: '/tutors', label: 'Cari tutor', dot: '#6BD81E' },
  { to: '/app/tutor', label: 'Panel tutor', dot: '#BE6FE0' },
]

export type AppUser = { name: string; detail: string }

/** Signed-in area: white sidebar (stacks on top on narrow screens) + cream content. */
export function AppLayout({ user }: { user?: AppUser }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-cream font-body text-ink">
      <aside className="flex flex-[1_1_220px] flex-col gap-1 border-r border-line bg-white px-4 py-6">
        <Logo height={34} className="self-start px-3.5 pb-5" />
        <nav aria-label="Menu aplikasi" className="flex flex-col gap-1">
          {NAV.map((n) => (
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
        {user && (
          <div className="mt-6 flex flex-col gap-0.5 rounded-2xl bg-cream p-3.5 text-sm">
            <strong>{user.name}</strong>
            <span className="text-muted">{user.detail}</span>
          </div>
        )}
      </aside>
      <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-6 p-8">
        <Outlet />
      </main>
    </div>
  )
}
