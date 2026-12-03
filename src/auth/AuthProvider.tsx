import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Profile } from '../lib/types'
import { AuthContext, type AuthState } from './context'

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) console.error('[auth] gagal memuat profil:', error.message)
  return (data as Profile | null) ?? null
}

function friendlyError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Email atau kata sandi salah. Coba cek lagi ya.'
  if (m.includes('email not confirmed')) return 'Email kamu belum dikonfirmasi. Cek inbox dulu, ya.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Koneksi lagi bermasalah. Coba lagi sebentar.'
  return 'Ada yang error nih. Coba lagi sebentar, ya.'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  // 1. keep the session in sync
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      if (!data.session) setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (!next) {
        setProfile(null)
        setLoading(false)
      }
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // 2. load the profile whenever the signed-in user changes
  //    (kept out of onAuthStateChange: calling Supabase inside that callback can deadlock)
  const userId = session?.user.id ?? null
  useEffect(() => {
    if (!userId) return
    let active = true
    fetchProfile(userId).then((p) => {
      if (!active) return
      setProfile(p)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [userId])

  const refreshProfile = useCallback(async () => {
    if (userId) setProfile(await fetchProfile(userId))
  }, [userId])

  const signIn = useCallback<AuthState['signIn']>(async (email, password) => {
    if (!isSupabaseConfigured) return { error: 'Supabase belum dikonfigurasi (cek .env.local).', role: null }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) return { error: friendlyError(error?.message ?? ''), role: null }
    const p = await fetchProfile(data.user.id)
    if (!p) return { error: 'Akunmu belum punya profil. Hubungi tutormu, ya.', role: null }
    setProfile(p)
    return { error: null, role: p.role }
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      role: profile?.role ?? null,
      loading,
      signIn,
      signOut,
      refreshProfile,
    }),
    [session, profile, loading, signIn, signOut, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
