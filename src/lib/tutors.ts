import { supabase } from './supabase'
import type { TutorProfile } from './types'

export type PublicTutor = TutorProfile & {
  profile: { full_name: string; username: string | null; avatar_url: string | null } | null
}

const SELECT = '*, profile:profiles(full_name, username, avatar_url)'

export async function fetchPublicTutors(): Promise<PublicTutor[]> {
  const { data, error } = await supabase
    .from('tutor_profiles')
    .select(SELECT)
    .eq('is_public', true)
    .order('price_from', { ascending: true })
  if (error) throw error
  return (data ?? []) as PublicTutor[]
}

export async function fetchPublicTutor(id: string): Promise<PublicTutor | null> {
  const { data, error } = await supabase.from('tutor_profiles').select(SELECT).eq('id', id).eq('is_public', true).maybeSingle()
  if (error) throw error
  return (data as PublicTutor | null) ?? null
}

// ---------- formatting ----------

export const tutorName = (t: PublicTutor) => t.profile?.full_name || 'Tutor teach’u'

/** 39999 → "Rp 39.999" */
export const priceShort = (n: number | null) => (n == null ? 'Segera' : `Rp ${n.toLocaleString('id-ID')}`)

/** 40000 → "Rp 40.000" */
export const priceFull = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

/** ['Online','Onsite'] → "Online & onsite" */
export function modesLabel(modes: string[]): string {
  const has = (m: string) => modes.includes(m)
  if (has('Online') && has('Onsite')) return 'Online & onsite'
  return modes[0] ?? 'Online'
}

export const gradesLabel = (g: string | null) => (g ? `Kelas ${g}` : 'Semua kelas')

export const isUuid = (s: string | undefined) =>
  !!s && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
