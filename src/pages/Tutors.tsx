import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../auth/context'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Logo } from '../components/Logo'
import { Chip } from '../components/Pill'
import { SubjectCard } from '../components/SubjectCard'
import { TutorCard, TutorCardSkeleton } from '../components/TutorCard'
import { whatsappUrl } from '../lib/config'
import { ACTIVE_SUBJECTS, COMING_SOON_SUBJECTS } from '../lib/subjects'
import { fetchPublicTutors, tutorName } from '../lib/tutors'
import { useAsync } from '../lib/useAsync'
import { usePageMeta } from '../lib/usePageMeta'
import { PublicLayout } from '../layouts/PublicLayout'

const FILTERS = ['Semua', ...ACTIVE_SUBJECTS.map((s) => s.name)]

export default function Tutors() {
  const [params, setParams] = useSearchParams()
  const subjectParam = params.get('subject')
  const subject = subjectParam && FILTERS.includes(subjectParam) ? subjectParam : 'Semua'
  const [query, setQuery] = useState('')
  const { user, role } = useAuth()
  const { data, loading, error, reload } = useAsync(fetchPublicTutors, [])

  usePageMeta(
    subject === 'Semua' ? 'Tutor kami' : `Tutor ${subject}`,
    'Cari tutor sebaya untuk Biologi, Matematika, dan Programming. Lihat profil, harga, dan jadwalnya, lalu booking lewat WhatsApp.',
  )

  const pick = (s: string) => {
    const next = new URLSearchParams(params)
    if (s === 'Semua') next.delete('subject')
    else next.set('subject', s)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data ?? []).filter((t) => {
      if (subject !== 'Semua' && !t.subjects.includes(subject)) return false
      if (!q) return true
      const hay = [tutorName(t), t.bio, t.grades ?? '', ...t.subjects, ...t.modes].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [data, subject, query])

  const header = (
    <header className="border-b-2 border-ink">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-[18px] px-5 py-[22px] sm:px-8">
        <Logo height={40} />
        <label className="order-3 flex min-h-[52px] w-full flex-[1_1_100%] items-center gap-2.5 rounded-lg border-2 border-ink bg-white px-4 focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-ink sm:order-none sm:flex-[1_1_320px]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2A1A24" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <span className="sr-only">Cari tutor</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari tutor, mapel, atau topik…"
            className="min-h-11 min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-[#7A6470] focus-visible:outline-none"
          />
        </label>
        <div className="ml-auto sm:ml-0">
          {user ? (
            <ButtonLink to={role === 'tutor' ? '/app/tutor' : '/app'}>Dashboard</ButtonLink>
          ) : (
            <ButtonLink to="/login">Masuk</ButtonLink>
          )}
        </div>
      </div>
      <div
        role="group"
        aria-label="Filter mapel"
        className="mx-auto flex max-w-[1200px] flex-wrap gap-2 px-5 pb-[18px] sm:px-8"
      >
        {FILTERS.map((f) => (
          <Chip key={f} selected={subject === f} onClick={() => pick(f)}>
            {f}
          </Chip>
        ))}
      </div>
    </header>
  )

  return (
    <PublicLayout header={header} footer="slim" footerNote="Belum nemu tutor yang cocok? Chat kami, nanti dicarikan.">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-[26px] px-5 pt-11 pb-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="m-0 font-heading text-[34px] font-bold sm:text-[40px]">Tutor seumuranmu</h1>
            <p className="mt-1.5 mb-0 text-[17px] text-muted">
              Semua tutor adalah pelajar yang sudah lulus materinya dengan nilai bagus.
            </p>
          </div>
          {!loading && !error && (
            <span className="font-bold text-muted" aria-live="polite">
              {list.length} tutor
            </span>
          )}
        </div>

        {loading && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6" aria-busy="true" aria-label="Memuat tutor">
            {[0, 1, 2].map((i) => (
              <TutorCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && error && (
          <EmptyState title="Waduh, tutornya gagal dimuat" body="Koneksi lagi bermasalah. Coba lagi sebentar, ya." mood="shake">
            <Button onClick={reload}>Coba lagi</Button>
          </EmptyState>
        )}

        {!loading && !error && list.length === 0 && (
          <EmptyState
            title={query ? 'Nggak ketemu tutor yang cocok' : 'Belum ada tutor untuk mapel ini'}
            body="Tenang, kami bisa bantu carikan. Chat aja lewat WhatsApp."
          >
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                pick('Semua')
              }}
            >
              Lihat semua tutor
            </Button>
            <ButtonLink to={whatsappUrl("Halo teach'u! Aku lagi cari tutor, bisa bantu?")} target="_blank" rel="noreferrer">
              Chat kami
            </ButtonLink>
          </EmptyState>
        )}

        {!loading && !error && list.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6">
            {list.map((t) => (
              <TutorCard key={t.id} tutor={t} />
            ))}
          </div>
        )}

        <section aria-labelledby="segera-h" className="mt-6 flex flex-col gap-4 border-t-2 border-dashed border-[#E4A9CB] pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="segera-h" className="m-0 font-heading text-[26px] font-bold">
                Segera hadir
              </h2>
              <p className="mt-1 mb-0 text-muted">Mapel baru lagi disiapin. Mau jadi yang pertama ikut?</p>
            </div>
            <ButtonLink
              to={whatsappUrl("Halo teach'u! Aku mau daftar duluan buat mapel yang segera hadir.")}
              target="_blank"
              rel="noreferrer"
            >
              Daftar via WhatsApp
            </ButtonLink>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            {COMING_SOON_SUBJECTS.map((s) => (
              <SubjectCard key={s.name} subject={s} />
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  )
}
