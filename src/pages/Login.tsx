import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AuthSplash } from '../auth/RequireAuth'
import { homeFor, useAuth } from '../auth/context'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { Mascot } from '../components/Mascot'
import { cn } from '../lib/cn'
import { isSupabaseConfigured } from '../lib/supabase'
import type { Role } from '../lib/types'
import { usePageMeta } from '../lib/usePageMeta'

const ROLES: { value: Role; label: string; cta: string }[] = [
  { value: 'student', label: 'Siswa', cta: 'Masuk sebagai siswa' },
  { value: 'tutor', label: 'Tutor', cta: 'Masuk sebagai tutor' },
]

const input =
  'min-h-11 rounded-[14px] border border-line-strong px-3.5 font-normal text-ink placeholder:text-[#7A6470]'

export default function Login() {
  const { user, role: myRole, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  usePageMeta('Masuk', "Masuk ke dashboard teach'u sebagai siswa atau tutor.")

  if (loading) return <AuthSplash />
  if (user && !busy) return <Navigate to={homeFor(myRole)} replace />

  const current = ROLES.find((r) => r.value === role)!

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const res = await signIn(email.trim(), password)
    if (res.error) {
      setError(res.error)
      setBusy(false)
      return
    }
    // the account's real role decides where to go, whatever the toggle says
    navigate(homeFor(res.role), { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5 py-12 font-body text-ink">
      <form
        onSubmit={onSubmit}
        className="flex w-full max-w-[420px] flex-col gap-5 rounded-[28px] border-2 border-ink bg-white p-9 shadow-[0_20px_40px_rgba(17,24,39,0.06)]"
        noValidate
      >
        <Logo height={40} className="self-start" />
        <div className="flex items-center gap-3.5">
          <Mascot size={84} alt="Maskot teach'u menyapa" className="flex-none" />
          <div className="flex flex-col gap-1.5">
            <h1 className="m-0 font-heading text-[26px] font-semibold">Halo lagi!</h1>
            <p className="m-0 text-[15px] text-muted">Pilih peranmu dulu.</p>
          </div>
        </div>

        <div role="group" aria-label="Peran" className="grid grid-cols-2 gap-1.5 rounded-2xl bg-cream-deep p-1">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              aria-pressed={role === r.value}
              onClick={() => setRole(r.value)}
              className={cn(
                'min-h-11 cursor-pointer rounded-[9px] border-0 font-semibold',
                role === r.value ? 'bg-white text-ink' : 'bg-transparent text-muted',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>

        {!isSupabaseConfigured && (
          <p role="alert" className="m-0 rounded-[14px] bg-tint-exam px-3.5 py-2.5 text-sm font-semibold">
            Supabase belum disambungkan. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dulu.
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Kata sandi
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </label>

        {error && (
          <p role="alert" className="m-0 rounded-[14px] bg-tint-red px-3.5 py-2.5 text-sm font-semibold">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy || !email || !password} className="py-3.5 font-semibold!">
          {busy ? 'Bentar ya…' : current.cta}
        </Button>
        <p className="m-0 text-center text-sm text-muted">
          Belum punya akun? Akun dibuatkan tutor setelah kamu{' '}
          <Link to="/#harga" className="text-primary">
            mendaftar
          </Link>
          .
        </p>
      </form>
    </div>
  )
}
