import { Link } from 'react-router'
import { ButtonLink } from '../components/Button'
import { Mascot } from '../components/Mascot'
import { SubjectCard } from '../components/SubjectCard'
import { TutorCard, TutorCardSkeleton } from '../components/TutorCard'
import { whatsappUrl } from '../lib/config'
import { ACTIVE_SUBJECTS, COMING_SOON_SUBJECTS } from '../lib/subjects'
import { fetchPublicTutors, priceShort, tutorName, type PublicTutor } from '../lib/tutors'
import { useAsync } from '../lib/useAsync'
import { usePageMeta } from '../lib/usePageMeta'
import { PublicLayout } from '../layouts/PublicLayout'

const PRICES = [
  { subject: 'Biologi', price: 'Rp 39.999', color: '#6BD81E' },
  { subject: 'Matematika', price: 'Rp 49.999', color: '#EF4B4B' },
  { subject: 'Programming', price: 'Rp 39.000', color: '#52BBEA' },
]

const STEPS = [
  { n: 1, color: '#EF4B4B', title: 'Pilih tutor', body: 'Lihat profil tutor, pilih mapel dan jadwal yang cocok.' },
  { n: 2, color: '#EDD33A', title: 'Tutor bersiap', body: 'Tutor mempelajari materimu dan bikin ringkasan.' },
  { n: 3, color: '#52BBEA', title: 'Belajar bareng', body: 'Onsite atau online via Zoom / Google Meet.' },
  { n: 4, color: '#6BD81E', title: 'Pantau progres', body: 'Nilai, catatan sesi, dan jadwal ujian masuk ke dashboard-mu.' },
]

const STICKERS = [
  { text: 'Nilai MTK +14!', bg: '#6BD81E', pos: 'top-[34px] left-0 sm:left-2.5', rot: '-6deg', delay: '0s' },
  { text: 'PAS H-5, siap!', bg: '#EDD33A', pos: 'bottom-11 right-0', rot: '5deg', delay: '.8s' },
  { text: 'Streak 5 minggu', bg: '#52BBEA', pos: 'bottom-[18px] left-2 sm:left-[30px]', rot: '-3deg', delay: '1.6s' },
]

const wrap = 'mx-auto max-w-[1200px] px-5 sm:px-8'
const h2 = 'm-0 font-heading text-[30px] font-bold sm:text-[38px]'

function subjectCaption(subject: string, tutors: PublicTutor[] | undefined, loading: boolean) {
  if (loading) return 'Memuat tutor…'
  const list = (tutors ?? []).filter((t) => t.subjects.includes(subject))
  if (!list.length) return 'Lihat tutor'
  const cheapest = Math.min(...list.map((t) => t.price_from ?? Infinity))
  return `${list.map(tutorName).join(', ')} · ${priceShort(Number.isFinite(cheapest) ? cheapest : null)}`
}

export default function Home() {
  usePageMeta(null, "Bimbel tutor sebaya: belajar Biologi, Matematika, dan Programming bareng tutor seumuranmu. Online atau onsite, Rp 39.000 – Rp 49.999 per sesi.")
  const { data: tutors, loading, error } = useAsync(fetchPublicTutors, [])

  return (
    <PublicLayout>
      {/* ---------- hero ---------- */}
      <section className={`${wrap} flex flex-wrap items-center gap-12 pt-10 pb-[72px]`}>
        <div className="flex flex-[1_1_320px] flex-col gap-5 sm:flex-[1_1_460px]">
          <span className="-rotate-3 self-start rounded-full bg-brand-yellow px-3.5 py-2 text-sm font-extrabold">
            Bimbel oleh pelajar, untuk pelajar
          </span>
          <h1 className="m-0 font-heading text-[42px] leading-[1.05] font-bold sm:text-[60px]">
            Belajar bareng tutor{' '}
            <span className="relative whitespace-nowrap text-primary">
              seumuranmu.
              <svg
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute -bottom-2.5 left-0 h-4 w-full"
              >
                <path d="M4 14 Q80 2 150 10 T296 6" fill="none" stroke="#EC64B8" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="m-0 max-w-[520px] text-[17px] leading-[1.6] text-muted sm:text-[19px]">
            Belajarnya santai, progresnya serius. Tutor sebaya yang ngerti cara kamu belajar, setiap sesi tercatat, dan
            nilai ujianmu kelihatan naiknya.
          </p>
          <div className="mt-1.5 flex flex-wrap gap-3.5">
            <ButtonLink to="/tutors" size="lg">
              Cari tutor
            </ButtonLink>
            <ButtonLink to="/app" variant="outline" size="lg">
              Lihat contoh dashboard
            </ButtonLink>
          </div>
          <p className="m-0 text-[15px] text-muted">
            Onsite atau online via Zoom / Google Meet · Rp 39.000 – Rp 49.999 per sesi
          </p>
        </div>

        <div className="relative flex min-h-[400px] flex-[1_1_300px] items-center justify-center sm:flex-[1_1_380px]">
          <div
            aria-hidden="true"
            className="absolute inset-x-[30px] inset-y-5 bg-blush"
            style={{ borderRadius: '48% 52% 44% 56% / 55% 45% 55% 45%' }}
          />
          <Mascot size={260} alt="Maskot teach'u mengedip" className="relative max-w-[70%]" />
          {STICKERS.map((s) => (
            <span
              key={s.text}
              aria-hidden="true"
              className={`floaty absolute ${s.pos} rounded-2xl border-2 border-ink px-3.5 py-2.5 text-[15px] font-extrabold whitespace-nowrap`}
              style={{ background: s.bg, rotate: s.rot, animationDelay: s.delay }}
            >
              {s.text}
            </span>
          ))}
        </div>
      </section>

      {/* ---------- subjects ---------- */}
      <section className={`${wrap} flex flex-col gap-6 pb-[72px]`} aria-labelledby="mapel-h">
        <h2 id="mapel-h" className={h2}>
          Mau belajar apa?
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {ACTIVE_SUBJECTS.map((s) => (
            <SubjectCard
              key={s.name}
              subject={s}
              to={`/tutors?subject=${encodeURIComponent(s.name)}`}
              caption={subjectCaption(s.name, tutors, loading)}
            />
          ))}
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {COMING_SOON_SUBJECTS.map((s) => (
            <SubjectCard key={s.name} subject={s} />
          ))}
        </div>
      </section>

      {/* ---------- tutors ---------- */}
      <section className="border-y-2 border-ink bg-white px-5 py-[72px] sm:px-8" aria-labelledby="tutor-h">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="tutor-h" className={h2}>
              Kenalan sama tutornya
            </h2>
            <Link to="/tutors" className="font-extrabold">
              Lihat semua tutor →
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5" aria-busy={loading}>
            {loading && [0, 1, 2].map((i) => <TutorCardSkeleton key={i} />)}
            {!loading && error && (
              <p className="m-0 font-semibold text-muted">Tutor belum bisa dimuat. Coba refresh halaman, ya.</p>
            )}
            {tutors?.slice(0, 3).map((t) => (
              <TutorCard key={t.id} tutor={t} cta="Booking →" compact />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section id="cara" className={`${wrap} flex scroll-mt-4 flex-col gap-7 py-[72px]`} aria-labelledby="cara-h">
        <h2 id="cara-h" className={h2}>
          Cara kerja
        </h2>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[18px] p-0">
          {STEPS.map((s) => (
            <li key={s.n} className="flex flex-col gap-2 rounded-3xl bg-white p-[22px]">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full font-heading text-[22px] font-bold"
                style={{ background: s.color }}
              >
                {s.n}
              </span>
              <strong className="text-lg">
                <span className="sr-only">Langkah {s.n}: </span>
                {s.title}
              </strong>
              <span className="leading-normal text-muted">{s.body}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- pricing ---------- */}
      <section id="harga" className="scroll-mt-4 px-5 pb-[72px] sm:px-8" aria-labelledby="harga-h">
        <div className="on-dark mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 rounded-[32px] bg-ink p-7 text-white sm:p-12">
          <div className="flex flex-[1_1_280px] flex-col gap-3 sm:flex-[1_1_420px]">
            <h2 id="harga-h" className={h2}>
              Harga ramah kantong pelajar
            </h2>
            <p className="m-0 text-[17px] leading-[1.6] text-line sm:text-lg">
              Rp 39.000 – Rp 49.999 per sesi, tergantung mapel. Dashboard, catatan sesi, kalender, dan bank soal sudah
              termasuk.
            </p>
            <ul className="m-0 mt-1 flex list-none flex-wrap gap-2.5 p-0">
              {PRICES.map((p) => (
                <li
                  key={p.subject}
                  className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 font-bold"
                >
                  <span aria-hidden="true" className="size-3 rounded-full" style={{ background: p.color }} />
                  {p.subject} <span className="text-brand-yellow">{p.price}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-[1_1_260px] flex-col gap-3 rounded-3xl bg-cream p-[26px] text-ink sm:flex-[0_1_340px]">
            <span className="text-[15px] font-bold text-muted">Mulai dari</span>
            <span className="font-heading text-[40px] font-bold sm:text-[46px]">
              Rp 39.000<span className="text-[17px] font-semibold text-muted"> / sesi</span>
            </span>
            <ButtonLink to={whatsappUrl("Halo teach'u! Aku mau daftar les. Boleh info lebih lanjut?")} target="_blank" rel="noreferrer">
              Daftar via WhatsApp
            </ButtonLink>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
