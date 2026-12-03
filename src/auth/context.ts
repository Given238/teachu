import type { Session, User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { Profile, Role } from '../lib/types'

export type AuthState = {
  session: Session | null
  user: User | null
  profile: Profile | null
  role: Role | null
  /** True until the first session (and its profile) has been loaded. */
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null; role: Role | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth() must be used inside <AuthProvider>')
  return ctx
}

/** Where each role lands after logging in. */
export const homeFor = (role: Role | null) => (role === 'tutor' ? '/app/tutor' : '/app')
