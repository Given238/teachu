import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { PriceTag } from '../components/PriceTag'
import { SubjectTag } from '../components/SubjectTag'
import { TutorPhoto } from '../components/TutorCard'
import { cn } from '../lib/cn'
import { whatsappUrl } from '../lib/config'
import { nextSlots } from '../lib/slots'
import {
  fetchPublicTutor,
  gradesLabel,
  isUuid,
  modesLabel,
  priceFull,
  tutorName,
  type PublicTutor,
} from '../lib/tutors'
import { useAsync } from '../lib/useAsync'
import { usePageMeta } from '../lib/usePageMeta'
import { PublicLayout, SlimHeader } from '../layouts/PublicLayout'

const PERKS = [
  'Ringkasan materi (PDF)',
  'Latihan soal + pembahasan',
  'Nilai & catatan di dashboard',
  'Pengingat jadwal ujian',
]

type Mode = 'Online' | 'Onsite'

function packagesFor(price: number) {
  return [
    { id: 'single', label: '1 sesi · 90 menit', price: priceFull(price), note: 'per sesi' },
    { id: 'pack4', label: 'Paket 4 sesi', price: priceFull(price * 4), note: 'untuk 4 sesi, berlaku 1 bulan' },
  ]
}

function BookingCard({ tutor }: { tutor: PublicTutor }) {
  const name = tutorName(tutor)
  const price = tutor.price_from ?? 0
  const packs = packagesFor(price)
  const slots = useMemo(() => nextSlots(6), [])
  const modes = (['Online', 'Onsite'] as Mode[]).filter((m) => tutor.modes.includes(m))

  const [pack, setPack] = useState(0)
  const [mode, setMode] = useState<Mode>(modes[0] ?? 'Online')
  const [slot, setSlot] = useState(0)
  const [subject, setSubject] = useState(tutor.subjects[0] ?? '')

  const s = slots[slot]
  const summary = `${s.day} · ${s.time} · ${mode}`
  const message = [
    `Halo kak ${name}! Aku mau booking les di teach'u.`,
    '',
    `Mapel: ${subject}`,
    `Paket: ${packs[pack].label} (${packs[pack].price})`,
    `Jadwal: ${s.day}, jam ${s.time}`,
    `Mode: ${mode}`,
    '',
    'Masih ada slot nggak, kak? Makasih!',
  ].join('\n')

  return (
    <aside
      aria-label="Booking"
      className="flex min-w-0 flex-[2_1_300px] flex-col rounded-[6px] border-2 border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] lg:sticky lg:top-6"
    >
      <div className="flex flex-col gap-1.5 border-b-2 border-ink p-[22px]">
        <PriceTag size="lg">{packs[pack].price}</PriceTag>
        <span className="font-bold text-muted">{packs[pack].note}</span>
      </div>
      <div className="flex flex-col gap-[18px] p-[22px]">
        {tutor.subjects.length > 1 && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 font-extrabold">Mapel</legend>
            <div className="flex flex-wrap gap-2">
              {tutor.subjects.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={subject === x}
                  onClick={() => setSubject(x)}
                  className={cn(
                    'min-h-11 cursor-pointer rounded-full border-2 border-ink px-4 font-extrabold',
                    subject === x ? 'bg-ink text-white' : 'bg-white text-ink',
                  )}
                >
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-2 font-extrabold">Paket</legend>
          {packs.map((k, i) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={pack === i}
              onClick={() => setPack(i)}
              className={cn(
                'flex min-h-[52px] cursor-pointer flex-wrap items-center justify-between gap-x-3 rounded-[14px] border-2 px-4 text-left font-bold text-ink',
                pack === i ? 'border-primary bg-blush' : 'border-line bg-white hover:border-line-strong',
              )}
            >
              <span>{k.label}</span>
              <span>{k.price}</span>
            </button>
          ))}
        </fieldset>

        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 font-extrabold">Mode</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['Online', 'Onsite'] as Mode[]).map((m) => {
              const available = modes.includes(m)
              return (
                <button
                  key={m}
                  type="button"
                  disabled={!available}
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'min-h-[46px] cursor-pointer rounded-full border-2 border-ink font-extrabold',
                    mode === m ? 'bg-ink text-white' : 'bg-white text-ink',
                    !available && 'cursor-not-allowed border-dashed border-line-strong text-muted line-through',
                  )}
                >
                  {m}
                  {!available && <span className="sr-only"> (tidak tersedia)</span>}
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 font-extrabold">Pilih jadwal</legend>
          <div className="grid grid-cols-2 gap-2">
            {slots.map((x, i) => (
              <button
                key={x.key}
                type="button"
                aria-pressed={slot === i}
                onClick={() => setSlot(i)}
                className={cn(
                  'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-[14px] border-2 leading-tight text-ink',
                  slot === i ? 'border-ink bg-brand-yellow' : 'border-line bg-white hover:border-line-strong',
                )}
              >
                <strong>{x.day}</strong>
                <span className="text-sm">{x.time}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <ButtonLink
          to={whatsappUrl(message, tutor.whatsapp ?? undefined)}
          target="_blank"
          rel="noreferrer"
          size="lg"
          className="text-center"
        >
          Booking {summary}
        </ButtonLink>
        <span className="text-center text-sm text-muted">
          Konfirmasi &amp; pembayaran lewat WhatsApp. Reschedule gratis sampai H-1.
        </span>
      </div>
    </aside>
  )
}

function DetailSkeleton() {
  return (
    <div className="flex flex-wrap items-start gap-8" aria-busy="true" aria-label="Memuat profil tutor">
      <div className="flex-[3_1_420px] animate-pulse rounded-[6px] border-2 border-line bg-white">
        <div className="h-[320px] bg-cream-deep" />
        <div className="flex flex-col gap-3 p-7">
          <div className="h-9 w-1/2 rounded-full bg-cream-deep" />
          <div className="h-5 w-1/3 rounded-full bg-cream-deep" />
          <div className="h-24 rounded-2xl bg-cream-deep" />
        </div>
      </div>
      <div className="h-[520px] flex-[2_1_300px] animate-pulse rounded-[6px] border-2 border-line bg-white" />
    </div>
  )
}

export default function TutorDetail() {
  const { id } = useParams()
  const valid = isUuid(id)
  const { data: tutor, loading, error } = useAsync(
    () => (valid ? fetchPublicTutor(id!) : Promise.resolve(null)),
    [id],
  )
  const name = tutor ? tutorName(tutor) : null

  usePageMeta(
    name ? `${name} · Tutor ${tutor!.subjects.join(', ')}` : 'Profil tutor',
    name
      ? `Belajar ${tutor!.subjects.join(', ')} bareng ${name} di teach'u. ${gradesLabel(tutor!.grades)}, ${modesLabel(tutor!.modes).toLowerCase()}. Booking lewat WhatsApp.`
      : undefined,
  )

  return (
    <PublicLayout
      header={
        <SlimHeader>
          <Link to="/tutors" className="font-extrabold">
            ← Semua tutor
          </Link>
        </SlimHeader>
      }
      footer="slim"
      footerNote="Ada pertanyaan sebelum booking? Chat aja dulu."
    >
      <div className="mx-auto max-w-[1200px] px-5 pt-10 pb-16 sm:px-8">
        {loading && <DetailSkeleton />}

        {!loading && (error || !tutor) && (
          <EmptyState
            title={error ? 'Profil tutor gagal dimuat' : 'Tutornya nggak ketemu'}
            body={error ? 'Koneksi lagi bermasalah. Coba refresh, ya.' : 'Mungkin link-nya salah, atau tutor ini belum buka kelas.'}
            mood="shake"
          >
            <ButtonLink to="/tutors">Lihat semua tutor</ButtonLink>
          </EmptyState>
        )}

        {!loading && tutor && (
          <div className="flex flex-wrap items-start gap-8">
            <article className="min-w-0 flex-[3_1_420px] rounded-[6px] border-2 border-ink bg-white">
              <TutorPhoto tutor={tutor} height={320} />
              <div className="flex flex-col gap-5 p-5 sm:p-7">
                <div className="flex flex-col gap-2">
                  <h1 className="m-0 font-heading text-[32px] font-bold sm:text-[38px]">{name}</h1>
                  <div className="flex flex-wrap items-center gap-2">
                    {tutor.subjects.map((s) => (
                      <SubjectTag key={s} name={s} size="md" />
                    ))}
                    <span className="font-bold text-muted">
                      · {gradesLabel(tutor.grades)} · {modesLabel(tutor.modes)}
                    </span>
                  </div>
                </div>
                <section className="flex flex-col gap-2 border-t-2 border-ink pt-[18px]">
                  <h2 className="m-0 font-heading text-[22px] font-semibold">Tentang aku</h2>
                  <p className="m-0 leading-[1.7] whitespace-pre-line text-muted-2">
                    {tutor.bio || 'Bio tutor lagi ditulis. Chat aja dulu buat kenalan!'}
                  </p>
                </section>
                <section className="flex flex-col gap-2.5 border-t-2 border-ink pt-[18px]">
                  <h2 className="m-0 font-heading text-[22px] font-semibold">Yang kamu dapat tiap sesi</h2>
                  <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-2.5 p-0">
                    {PERKS.map((p) => (
                      <li key={p} className="rounded-2xl bg-cream p-3.5 font-bold">
                        {p}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </article>
            <BookingCard tutor={tutor} />
          </div>
        )}
      </div>
    </PublicLayout>
  )
}
