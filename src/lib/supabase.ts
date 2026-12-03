import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** False when .env.local (or the Netlify env vars) are missing. Pages can show a friendly warning. */
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  console.warn(
    "[teach'u] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi. Copy .env.example ke .env.local dan isi nilainya.",
  )
}

// Fallback values keep the app from crashing when env vars are missing; requests will simply fail.
export const supabase = createClient(url || 'http://localhost:54321', anonKey || 'missing-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true },
})
