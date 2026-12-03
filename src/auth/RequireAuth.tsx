import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Mascot } from '../components/Mascot'
import type { Role } from '../lib/types'
import { homeFor, useAuth } from './context'

export function AuthSplash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream font-body text-ink" role="status">
      <Mascot size={110} alt="" />
      <span className="font-bold text-muted">Bentar ya, lagi siap-siap…</span>
    </div>
  )
}

/** Sends logged-out visitors to /login (and back here afterwards). Optionally restricts to one role. */
export function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { user, role: myRole, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthSplash />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && myRole !== role) return <Navigate to={homeFor(myRole)} replace />
  return <>{children}</>
}
