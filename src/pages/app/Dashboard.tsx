import { Link, useSearchParams } from 'react-router'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../../auth/context'
import { ButtonLink } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { Mascot } from '../../components/Mascot'
import { Pill } from '../../components/Pill'
import { StatTile } from '../../components/StatTile'
import { whatsappUrl } from '../../lib/config'
import { countdown, daysBetween, fmtDayMonth, fmtLong, fmtMonthYear, fmtTimeRange, MONTHS_SHORT, parts, todayYmd, ymdOf } from '../../lib/dates'
import {
  biggestImprovement,
  dashboardStats,
  doneLessons,
  examProgress,
  fetchExams,
  fetchLessons,
  fetchMyStudents,
  nextLesson,
  quizTrend,
  subjectAverages,
  upcomingExams,
  type ExamRow,
  type LessonRow,
} from '../../lib/learning'
import { getSubject, subjectTint } from '../../lib/subjects'
import { fetchStudentProfile } from '../../lib/tutorActions'
import type { Profile } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import { ErrorPanel, h2, PageHeader, PanelHeader } from './ui'

const PINK = '#B8277E'
const subjectColor = (name: string) => getSubject(name)?.color ?? PINK
const shortName = (name: string) => getSubject(name)?.short ?? name

export default function Dashboard() {
  const { role } = useAuth()
  const [params] = useSearchParams()
  const studentParam = params.get('student')
  if (role === 'tutor') return studentParam ? <TutorStudentDashboard studentId={studentParam} /> : <TutorHint />
  return <OwnDashboard />
}

function OwnDashboard() {
  usePageMeta('Dashboard', 'Progres belajarmu: nilai kuis, nilai ujian, jadwal ujian, dan sesi les berikutnya.')
  const { user, profile } = useAuth()
  const uid = user?.id
  const { data, loading, error, reload } = useAsync(
    () => (uid ? Promise.all([fetchLessons(uid), fetchExams(uid)]) : Promise.resolve(null)),
    [uid],
  )
  return <DashboardView profile={profile} lessons={data?.[0]} exams={data?.[1]} loading={loading} error={error} reload={reload} />
}

function TutorHint() {
  usePageMeta('Dashboard')
  return (
    <>
    <PageHeader title="Dashboard" />
    <EmptyState title="Dashboard ini buat siswa" body="Pilih siswa di panel tutor (tabel Siswaku) buat lihat dashboard mereka." mood="idle">
      <ButtonLink to="/app/tutor">Buka panel tutor</ButtonLink>
      <ButtonLink to="/app/calendar" variant="outline">
        Lihat kalender
      </ButtonLink>
    </EmptyState>
    </>
  )
}

/** Read-only view of one of the tutor's own students (RLS also enforces this server-side). */
function TutorStudentDashboard({ studentId }: { studentId: string }) {
  const { user } = useAuth()
  const uid = user?.id
  const { data, loading, error, reload } = useAsync(async () => {
    if (!uid) return null
    const mine = await fetchMyStudents(uid)
    if (!mine.some((s) => s.id === studentId)) return { allowed: false as const }
    const [profile, lessons, exams] = await Promise.all([fetchStudentProfile(studentId), fetchLessons(studentId), fetchExams(studentId)])
    return { allowed: true as const, profile, lessons, exams }
  }, [uid, studentId])
  usePageMeta(data?.allowed && data.profile ? `Dashboard ${data.profile.full_name}` : 'Dashboard siswa')

  if (!loading && !error && data && !data.allowed) {
    return (
      <>
      <PageHeader title="Dashboard siswa" />
      <EmptyState title="Siswa ini bukan siswamu" body="Kamu cuma bisa lihat dashboard siswa yang terhubung ke akunmu." mood="shake">
        <ButtonLink to="/app/tutor">Balik ke panel tutor</ButtonLink>
      </EmptyState>
      </>
    )
  }
  const viewing = data?.allowed ? data : null
  return (
    <>
      <div role="note" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-[#FDE68A] px-4 py-3 font-bold">
        <span>Mode lihat saja: ini dashboard {viewing?.profile?.full_name ?? 'siswamu'}.</span>
        <ButtonLink to="/app/tutor" variant="outline" className="min-h-10 px-4 py-2 text-sm">
          Balik ke panel tutor
        </ButtonLink>
      </div>
      <DashboardView
        profile={viewing?.profile ?? null}
        lessons={viewing?.lessons}
        exams={viewing?.exams}
        loading={loading}
        error={error}
        reload={reload}
        readOnly
      />
    </>
  )
}

function DashboardView({
  profile,
  lessons = [],
  exams = [],
  loading,
  error,
  reload,
  readOnly = false,
}: {
  profile: Profile | null
  lessons?: LessonRow[]
  exams?: ExamRow[]
  loading: boolean
  error: Error | null
  reload: () => void
  readOnly?: boolean
}) {
  const name = profile?.full_name?.split(' ')[0] || (readOnly ? 'siswa' : 'kamu')
  const meta = [
    profile?.username && `@${profile.username}`,
    profile?.grade && `Kelas ${profile.grade}`,
    profile?.created_at && `Gabung ${fmtMonthYear(ymdOf(profile.created_at))}`,
  ].filter(Boolean)

  return (
    <>
      {/* ---------- profile card ---------- */}
      <Card as="section" radius="lg" border="thick" className="overflow-hidden" aria-labelledby="halo-h">
        <div className="relative flex h-[170px] items-end justify-center bg-brand-purple">
          <span aria-hidden="true" className="absolute top-[22px] left-[26px] size-[18px] rounded-full bg-brand-yellow" />
          <span aria-hidden="true" className="absolute top-[60px] left-[70px] size-3 rounded-full bg-white/60" />
          <span aria-hidden="true" className="absolute top-[30px] right-[60px] h-3 w-[22px] rotate-[25deg] rounded-md bg-brand-green" />
          <span aria-hidden="true" className="absolute right-[110px] bottom-[34px] size-3.5 rotate-45 bg-brand-blue" />
          <span aria-hidden="true" className="absolute bottom-[50px] left-[22%] h-2.5 w-4 -rotate-12 rounded bg-brand-pink" />
          <Mascot size={140} mood="idle" alt="" className="-mb-1.5" />
        </div>
        <div className="flex flex-col gap-[18px] px-[26px] pt-[22px] pb-[26px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 id="halo-h" className="m-0 font-heading text-[30px] font-bold">
                {readOnly ? (profile?.full_name ?? 'Dashboard siswa') : `Halo, ${name}!`}
              </h1>
              {meta.length > 0 && <p className="mt-1 mb-0 font-semibold text-muted">{meta.join(' · ')}</p>}
            </div>
            {!readOnly && (
              <ButtonLink to="/tutors" variant="outline" className="tracking-[.5px]">
                + BOOKING SESI
              </ButtonLink>
            )}
          </div>
          {loading ? (
            <div aria-hidden="true" className="h-[74px] animate-pulse rounded-2xl bg-cream" />
          ) : (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-y-3">
              {dashboardStats(lessons, exams).map((s) => (
                <StatTile key={s.label} value={s.value} label={s.label} note={s.note} />
              ))}
            </div>
          )}
        </div>
      </Card>

      {error && <ErrorPanel onRetry={reload} />}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        !error && (
          <>
            <div className="flex flex-wrap gap-4">
              <QuizTrend lessons={lessons} />
              <SubjectAverages lessons={lessons} exams={exams} />
            </div>
            <div className="flex flex-wrap gap-4">
              <ExamProgress exams={exams} />
              <ExamSchedule exams={exams} readOnly={readOnly} />
            </div>
            <div className="flex flex-wrap gap-4">
              <RecentLessons lessons={lessons} readOnly={readOnly} />
              <NextLesson lessons={lessons} readOnly={readOnly} />
            </div>
          </>
        )
      )}
    </>
  )
}

const wide = 'flex min-w-0 flex-[2_1_420px] flex-col p-5'
const narrow = 'flex min-w-0 flex-[1_1_280px] flex-col p-5'

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-4">
      <div className="h-[300px] flex-[2_1_420px] animate-pulse rounded-[22px] border border-line bg-white" />
      <div className="h-[300px] flex-[1_1_280px] animate-pulse rounded-[22px] border border-line bg-white" />
    </div>
  )
}

// ---------------------------------------------------------------------

function QuizTrend({ lessons }: { lessons: LessonRow[] }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const points = quizTrend(lessons)
  const scored = points.filter((p) => p.score != null)
  const summary = scored.length
    ? `Nilai kuis 6 minggu terakhir: ${scored.map((p) => `${p.label} ${p.score}`).join(', ')}`
    : 'Belum ada nilai kuis'

  return (
    <Card as="section" className={`${wide} gap-3`} aria-labelledby="trend-h">
      <PanelHeader id="trend-h" title="Tren nilai kuis" aside="6 minggu terakhir · semua mapel" />
      {scored.length === 0 ? (
        <EmptyState compact title="Belum ada nilai kuis nih" body="Nilai kuis dari tiap sesi bakal muncul di sini." />
      ) : (
        <>
          <div role="img" aria-label={summary} className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} stroke="#F7ECE2" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: '#5A4752', fontSize: 12 }} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickLine={false} axisLine={false} tick={{ fill: '#5A4752', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [String(v), 'Nilai kuis']}
                  labelFormatter={(_, p) => (p?.[0] ? `Minggu mulai ${fmtDayMonth(p[0].payload.week)}` : '')}
                  contentStyle={{ borderRadius: 12, border: '1px solid #F1DCCB', fontFamily: 'Nunito, sans-serif' }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke={PINK}
                  strokeWidth={3}
                  connectNulls
                  dot={{ r: 4, fill: PINK, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={!reducedMotion}
                  animationDuration={280}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-y-1 text-center text-xs text-muted sm:grid-cols-6">
            {points.map((p) => (
              <span key={p.week}>
                {p.label} · {p.score ?? '–'}
              </span>
            ))}
          </div>
        </>
      )}
    </Card>
  )
}

function SubjectAverages({ lessons, exams }: { lessons: LessonRow[]; exams: ExamRow[] }) {
  const rows = subjectAverages(lessons, exams)
  return (
    <Card as="section" className={`${narrow} gap-3.5`} aria-labelledby="mapel-h">
      <h2 id="mapel-h" className={h2}>
        Rata-rata per mapel
      </h2>
      {rows.length === 0 ? (
        <EmptyState compact title="Belum ada nilai" body="Ikut sesi dulu, nanti rata-ratamu kelihatan di sini." />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {rows.map((r) => (
            <li key={r.subject} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-sm">
                <span>{r.subject}</span>
                <strong>{r.score}</strong>
              </div>
              <div className="h-2.5 rounded-full bg-cream-deep">
                <div className="h-2.5 rounded-full" style={{ width: `${r.score}%`, background: subjectColor(r.subject) }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function ExamProgress({ exams }: { exams: ExamRow[] }) {
  const rows = examProgress(exams)
  const best = biggestImprovement(rows)
  return (
    <Card as="section" className={`${wide} gap-3.5`} aria-labelledby="ujian-h">
      <PanelHeader id="ujian-h" title="Progres nilai ujian" aside="UH · PTS · PAS · diinput tutor" />
      {rows.length === 0 ? (
        <EmptyState compact title="Belum ada nilai ujian" body="Kabarin nilai UH, PTS, atau PAS-mu ke tutor, nanti progresnya muncul di sini." />
      ) : (
        <>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {rows.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <div className="flex flex-[0_0_170px] flex-col gap-0.5">
                  <strong className="text-sm">{e.type}</strong>
                  <span className="text-xs text-muted">
                    {e.subject} · {fmtDayMonth(e.date)}
                  </span>
                </div>
                <div className="h-3 min-w-[120px] flex-[1_1_140px] rounded-full bg-blush">
                  <div className="h-3 rounded-full bg-primary" style={{ width: `${e.score}%` }} />
                </div>
                <strong className="w-8 text-right">{e.score}</strong>
                <span
                  className="w-11 text-[13px] font-bold"
                  style={{ color: e.delta == null || e.delta === 0 ? '#5A4752' : e.delta > 0 ? '#2E7D0E' : '#B91C1C' }}
                >
                  {e.delta == null ? '—' : e.delta > 0 ? `+${e.delta}` : e.delta}
                </span>
              </li>
            ))}
          </ul>
          {best && (
            <p className="m-0 border-t border-cream-deep pt-3 text-[13px] text-muted">
              {best.subject} naik <strong className="text-success">+{best.delta} poin</strong> dari {best.prevType} ke {best.type}.
            </p>
          )}
        </>
      )}
    </Card>
  )
}

function ExamSchedule({ exams, readOnly = false }: { exams: ExamRow[]; readOnly?: boolean }) {
  const today = todayYmd()
  const rows = upcomingExams(exams, today)
  return (
    <Card as="section" className={`${narrow} gap-3`} aria-labelledby="jadwal-h">
      <h2 id="jadwal-h" className={h2}>
        Jadwal ujian
      </h2>
      {rows.length === 0 ? (
        <EmptyState compact title="Belum ada ujian" body="Santai dulu. Kalau ada jadwal ujian, kabarin admin lewat WhatsApp ya." mood="idle" />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {rows.map((e) => {
            const p = parts(e.date)
            const days = daysBetween(today, e.date)
            return (
              <li key={e.id} className="flex items-center gap-3">
                <div className="flex size-[52px] flex-none flex-col items-center justify-center rounded-2xl bg-blush leading-tight text-nav-active">
                  <strong className="text-lg">{p.day}</strong>
                  <span className="text-[11px]">{MONTHS_SHORT[p.month0]}</span>
                </div>
                <div className="flex min-w-0 flex-auto flex-col gap-0.5">
                  <strong className="text-sm">
                    {e.type} {e.subject}
                  </strong>
                  {e.scope && <span className="text-xs text-muted">{e.scope}</span>}
                </div>
                <span className="flex flex-none items-center gap-1">
                  {/* exam panic: the mascot trembles at H-3 and closer */}
                  {days <= 3 && <Mascot size={30} mood="shake" alt="" />}
                  <Pill bg={days <= 7 ? '#FDE68A' : '#F7ECE2'}>{countdown(days)}</Pill>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <Link to="/app/calendar" className="mt-auto text-sm font-semibold">
        {readOnly ? 'Lihat kalender semua siswa' : 'Lihat di kalender'}
      </Link>
    </Card>
  )
}

function RecentLessons({ lessons, readOnly = false }: { lessons: LessonRow[]; readOnly?: boolean }) {
  const rows = doneLessons(lessons).slice(0, 4)
  return (
    <Card as="section" className={`${wide} gap-1`} aria-labelledby="terakhir-h">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 id="terakhir-h" className={h2}>
          Sesi terakhir
        </h2>
        {rows.length > 0 && (
          <Link to="/app/lessons" className="text-sm">
            Lihat semua
          </Link>
        )}
      </div>
      {rows.length === 0 ? (
        <EmptyState
          compact
          title="Belum ada sesi nih"
          body={readOnly ? 'Catat sesi pertamanya lewat panel tutor.' : 'Yuk booking dulu! Ringkasan tiap sesi bakal muncul di sini.'}
        >
          <ButtonLink to={readOnly ? '/app/tutor' : '/tutors'}>{readOnly ? 'Catat sesi' : 'Cari tutor'}</ButtonLink>
        </EmptyState>
      ) : (
        <ul className="m-0 list-none p-0">
          {rows.map((l) => (
            <li key={l.id}>
              <Link
                to={`/app/lessons?id=${l.id}`}
                className="flex items-center gap-3 border-t border-cream-deep py-3 text-ink no-underline hover:text-ink"
              >
                <Pill bg={subjectTint(l.subject)} className="flex-none">
                  {shortName(l.subject)}
                </Pill>
                <span className="min-w-0 flex-auto">{l.topic || l.subject}</span>
                <span className="text-[13px] whitespace-nowrap text-muted">{fmtDayMonth(l.date)}</span>
                <strong className="w-8 text-right">{l.quiz_score ?? '–'}</strong>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function NextLesson({ lessons, readOnly = false }: { lessons: LessonRow[]; readOnly?: boolean }) {
  const next = nextLesson(lessons)
  if (!next) {
    return (
      <section className={`${narrow} gap-2.5 rounded-[22px] bg-ink text-white`} aria-labelledby="next-h">
        <span id="next-h" className="text-[13px] text-line-strong">
          Sesi berikutnya
        </span>
        <strong className="text-xl">Belum ada jadwal</strong>
        <span className="text-[15px] text-line-strong">
          {readOnly ? 'Tambah jadwal sesi berikutnya lewat kalender.' : 'Yuk booking sesi biar streak-mu lanjut!'}
        </span>
        <ButtonLink to={readOnly ? '/app/calendar' : '/tutors'} variant="outline" className="mt-auto">
          {readOnly ? 'Buka kalender' : 'Booking sesi'}
        </ButtonLink>
      </section>
    )
  }
  const time = fmtTimeRange(next.start_time, next.end_time)
  const tutor = next.tutor?.full_name
  const where = next.mode === 'Online' ? 'Online via Zoom / Google Meet' : 'Onsite'
  const message = `Halo admin teach'u! Aku mau gabung sesi ${next.subject}${next.topic ? ` (${next.topic})` : ''}${tutor ? ` sama Kak ${tutor}` : ''} hari ${fmtLong(next.date)}${time ? `, ${time}` : ''}. ${next.mode === 'Online' ? 'Boleh minta link-nya?' : 'Ketemunya di mana ya?'}`
  return (
    <section className={`${narrow} gap-2.5 rounded-[22px] bg-ink text-white`} aria-labelledby="next-h">
      <span className="text-[13px] text-line-strong">Sesi berikutnya</span>
      <strong id="next-h" className="text-xl">
        {next.subject}
        {next.topic && ` · ${next.topic}`}
      </strong>
      <span className="text-[15px] text-line-strong">
        {fmtLong(next.date)}
        {time && ` · ${time}`}
        <br />
        {where}
        {tutor && ` · Tutor ${tutor}`}
      </span>
      {!readOnly && (
        <ButtonLink to={whatsappUrl(message)} target="_blank" rel="noreferrer" variant="outline" className="mt-auto">
          Gabung sesi
        </ButtonLink>
      )}
    </section>
  )
}
