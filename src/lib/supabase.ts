import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const missing = [!url && 'VITE_SUPABASE_URL', !publishableKey && 'VITE_SUPABASE_PUBLISHABLE_KEY'].filter(Boolean)
if (missing.length) {
  throw new Error(
    `[teach'u] Missing ${missing.join(' and ')}. ` +
      'Locally: copy .env.example to .env.local, fill it in and restart `npm run dev`. ' +
      'On Netlify: add them under Project configuration → Environment variables, then redeploy.',
  )
}

export const supabase = createClient(url!, publishableKey!, {
  auth: { persistSession: true, autoRefreshToken: true },
})
