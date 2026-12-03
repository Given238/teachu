import { useState, type FormEvent, type ReactNode } from 'react'
import { useAuth } from '../../auth/context'
import { Button, ButtonLink } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { SelectField, TextField } from '../../components/Field'
import { cn } from '../../lib/cn'
import { whatsappUrl } from '../../lib/config'
import {
  addDays,
  addMinutes,
  DAYS_SHORT,
  fmtTimeRange,
  MONTHS_LONG,
  parts,
  todayYmd,
  WEEKDAYS_MON_FIRST,
  ymd,
} from '../../lib/dates'
import {
  DEFAULT_LESSON_MINUTES,
  fetchExams,
  fetchLessons,
  fetchMyStudents,
  type ExamRow,
  type LessonRow,
  type StudentOption,
} from '../../lib/learning'
import { getSubject, SUBJECTS } from '../../lib/subjects'
import { supabase } from '../../lib/supabase'
import type { Exam } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import { ErrorPanel, h2, PageHeader } from './ui'

const LESSON_BG = '#FFC9E6'
const EXAM_BG = '#FDE68A'
const LESSON_DOT = '#B8277E'
const EXAM_DOT = '#D97706'

type CalEvent = {
  key: string
  date: string
  sort: string
  kind: 'lesson' | 'exam'
  chip: string
  title: string
  detail: string
}

const short = (subject: string) => getSubject(subject)?.short ?? subject
const firstName = (n: string | undefined) => n?.split(' ')[0] ?? ''

function toEvents(lessons: LessonRow[], exams: ExamRow[], showStudent: boolean): CalEvent[] {
  const who = (s: { full_name: string } | null) => (showStudent && s ? ` · ${firstName(s.full_name)}` : '')
  return [
    ...lessons.map((l) => {
      const time = fmtTimeRange(l.start_time, l.end_time)
      return {
        key: `l-${l.id}`,
        date: l.date,
        sort: l.start_time ?? '99',
        kind: 'lesson' as const,
        chip: `${short(l.subject)}${l.start_time ? ` ${time.split('–')[0]}` : ''}${who(l.student)}`,
        title: `Sesi ${l.subject}${showStudent && l.student ? ` · ${l.student.full_name}` : l.topic ? ` · ${l.topic}` : ''}`,
        detail: [time, l.mode, l.status === 'done' && 'selesai'].filter(Boolean).join(' · '),
      }
    }),
    ...exams.map((e) => ({
      key: `e-${e.id}`,
      date: e.date,
      sort: '00',
      kind: 'exam' as const,
      chip: `${e.type} ${short(e.subject)}${who(e.student)}`,
      title: `${e.type} ${e.subject}${showStudent && e.student ? ` · ${e.student.full_name}` : ''}`,
      detail: e.score != null ? `Nilai ${e.score}` : e.scope || 'Ujian sekolah',
    })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.sort.localeCompare(b.sort))
}

export default function Calendar() {
  usePageMeta('Kalender', 'Jadwal les dan ujian dalam satu kalender bulanan, plus agenda 7 hari ke depan.')
  const { user, role } = useAuth()
  const uid = user?.id
  const isTutor = role === 'tutor'
  const today = todayYmd()
  const t = parts(today)
  const [month, setMonth] = useState({ year: t.year, month0: t.month0 })

  const { data, loading, error, reload } = useAsync(async () => {
    if (!uid) return null
    // students: only their own rows; tutors: RLS returns every linked student's rows
    const [lessons, exams, students] = await Promise.all([
      fetchLessons(isTutor ? undefined : uid),
      fetchExams(isTutor ? undefined : uid),
      isTutor ? fetchMyStudents(uid) : Promise.resolve([] as StudentOption[]),
    ])
    return { events: toEvents(lessons, exams, isTutor), students }
  }, [uid, isTutor])

  const events = data?.events ?? []
  const byDate = new Map<string, CalEvent[]>()
  for (const e of events) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e])

  // grid: Monday on or before the 1st, through the Sunday on or after the last day
  const first = ymd(month.year, month.month0, 1)
  const last = ymd(month.year, month.month0 + 1, 0)
  const gridStart = addDays(first, -((parts(first).dow + 6) % 7))
  const gridEnd = addDays(last, (7 - parts(last).dow) % 7)
  const cells: string[] = []
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) cells.push(d)

  const agendaEnd = addDays(today, 6)
  const agenda = events.filter((e) => e.date >= today && e.date <= agendaEnd)

  const shift = (n: number) =>
    setMonth((m) => {
      const d = parts(ymd(m.year, m.month0 + n, 1))
      return { year: d.year, month0: d.month0 }
    })
  const isThisMonth = month.year === t.year && month.month0 === t.month0

  return (
    <>
      <PageHeader
        title="Kalender"
        subtitle={isTutor ? 'Semua sesi dan ujian siswamu dalam satu bulan.' : 'Jadwal les dan ujianmu bulan ini.'}
      />

      {error && <ErrorPanel onRetry={reload} />}

      <Card as="section" className="flex flex-col gap-3.5 p-4 sm:p-5" aria-labelledby="bulan-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <NavButton label="Bulan sebelumnya" onClick={() => shift(-1)}>
              ‹
            </NavButton>
            <h2 id="bulan-h" aria-live="polite" className="m-0 min-w-[150px] text-center font-heading text-xl font-semibold">
              {MONTHS_LONG[month.month0]} {month.year}
            </h2>
            <NavButton label="Bulan berikutnya" onClick={() => shift(1)}>
              ›
            </NavButton>
            {!isThisMonth && (
              <button
                type="button"
                onClick={() => setMonth({ year: t.year, month0: t.month0 })}
                className="ml-1 min-h-11 cursor-pointer rounded-[14px] border-0 bg-transparent px-2 font-bold text-link hover:text-primary-dark"
              >
                Hari ini
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3.5 text-[13px] text-muted-2">
            <Legend swatch={<span className="size-3 rounded" style={{ background: LESSON_BG }} />}>Sesi les</Legend>
            <Legend swatch={<span className="size-3 rounded" style={{ background: EXAM_BG }} />}>Ujian</Legend>
            <Legend swatch={<span className="box-border size-3 rounded border-2 border-primary" />}>Hari ini</Legend>
          </div>
        </div>

        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className={cn('grid min-w-[640px] grid-cols-7 gap-1.5', loading && 'animate-pulse')}>
            {WEEKDAYS_MON_FIRST.map((w) => (
              <div key={w} className="px-1.5 py-1 text-xs font-bold text-muted">
                {w}
              </div>
            ))}
            {cells.map((d) => {
              const p = parts(d)
              const inMonth = p.month0 === month.month0
              const isToday = d === today
              const list = inMonth ? (byDate.get(d) ?? []) : []
              return (
                <div
                  key={d}
                  className={cn(
                    'box-border flex min-h-[112px] min-w-0 flex-col gap-1 rounded-[14px] border-2 p-1.5',
                    inMonth ? 'bg-white' : 'bg-[#FBF3EA]',
                    isToday ? 'border-primary' : 'border-cream-deep',
                  )}
                >
                  <span className={cn('text-[13px] font-bold', inMonth ? 'text-ink' : 'text-[#7A6470]')}>
                    {p.day}
                    {isToday && <span className="sr-only"> (hari ini)</span>}
                  </span>
                  {list.map((e) => (
                    <span
                      key={e.key}
                      title={`${e.title}${e.detail ? ` · ${e.detail}` : ''}`}
                      className="truncate rounded-md px-1.5 py-[3px] text-[11px] leading-tight font-bold text-ink"
                      style={{ background: e.kind === 'lesson' ? LESSON_BG : EXAM_BG }}
                    >
                      {e.chip}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-start gap-4">
        <Card as="section" className="flex min-w-0 flex-[1_1_320px] flex-col gap-1 p-5" aria-labelledby="agenda-h">
          <h2 id="agenda-h" className={cn(h2, 'mb-2')}>
            Agenda 7 hari ke depan
          </h2>
          {loading ? (
            <div aria-hidden="true" className="h-32 animate-pulse rounded-2xl bg-cream" />
          ) : agenda.length === 0 ? (
            <EmptyState
              compact
              title="Seminggu ini kosong"
              body={isTutor ? 'Belum ada sesi atau ujian siswa. Tambah jadwal lewat form di sebelah.' : 'Belum ada sesi atau ujian. Yuk booking sesi!'}
              mood="idle"
            >
              {!isTutor && <ButtonLink to="/tutors">Cari tutor</ButtonLink>}
            </EmptyState>
          ) : (
            <ul className="m-0 list-none p-0">
              {agenda.map((e) => {
                const p = parts(e.date)
                return (
                  <li key={e.key} className="flex items-center gap-3 border-t border-cream-deep py-2.5">
                    <span className="flex-[0_0_64px] text-[13px] text-muted">
                      {e.date === today ? 'Hari ini' : `${DAYS_SHORT[p.dow]} ${p.day}`}
                    </span>
                    <span
                      aria-hidden="true"
                      className="size-2.5 flex-none rounded-full"
                      style={{ background: e.kind === 'lesson' ? LESSON_DOT : EXAM_DOT }}
                    />
                    <span className="min-w-0 flex-auto text-sm">
                      <strong>{e.title}</strong>
                      {e.detail && (
                        <>
                          <br />
                          <span className="text-muted">{e.detail}</span>
                        </>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        {isTutor ? (
          <AddEventForm students={data?.students ?? []} loading={loading} onSaved={reload} />
        ) : (
          <section className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5 rounded-[22px] bg-ink p-5 text-white" aria-labelledby="ganti-h">
            <span className="text-[13px] text-line-strong">Butuh ganti jadwal?</span>
            <strong id="ganti-h" className="text-lg">
              Jadwal diatur oleh tutormu
            </strong>
            <span className="text-[15px] leading-normal text-line-strong">
              Minta reschedule minimal H-1 lewat WhatsApp admin. Ujian dari sekolah juga bisa kamu kabarkan ke admin supaya masuk ke
              kalender.
            </span>
            <ButtonLink
              to={whatsappUrl("Halo admin teach'u! Aku mau ganti jadwal les / kabarin jadwal ujian.")}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="mt-1 self-start"
            >
              Chat admin
            </ButtonLink>
          </section>
        )}
      </div>
    </>
  )
}

function NavButton({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="size-11 flex-none cursor-pointer rounded-[14px] border border-line-strong bg-white text-xl text-ink hover:border-ink"
    >
      {children}
    </button>
  )
}

function Legend({ swatch, children }: { swatch: ReactNode; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      {swatch}
      {children}
    </span>
  )
}

// ---------------------------------------------------------------------

const EXAM_TYPES: Exam['type'][] = ['UH', 'PTS', 'PAS', 'Try out']

function AddEventForm({ students, loading, onSaved }: { students: StudentOption[]; loading: boolean; onSaved: () => void }) {
  const [kind, setKind] = useState<'lesson' | 'exam'>('lesson')
  const [studentId, setStudentId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('16:00')
  const [subject, setSubject] = useState(SUBJECTS[0].name)
  const [mode, setMode] = useState<'Online' | 'Onsite'>('Online')
  const [examType, setExamType] = useState<Exam['type']>('UH')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const student = studentId || students[0]?.id || ''

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!student || !date) {
      setMessage({ ok: false, text: 'Pilih siswa dan tanggalnya dulu, ya.' })
      return
    }
    setSaving(true)
    setMessage(null)
    const { error } =
      kind === 'lesson'
        ? await supabase.from('lessons').insert({
            student_id: student,
            subject,
            topic: note.trim(),
            date,
            start_time: time || null,
            end_time: time ? addMinutes(time, DEFAULT_LESSON_MINUTES) : null,
            mode,
            status: 'scheduled',
          })
        : await supabase.from('exams').insert({
            student_id: student,
            type: examType,
            subject,
            date,
            scope: note.trim() || null,
          })
    setSaving(false)
    if (error) {
      setMessage({ ok: false, text: 'Gagal menyimpan. Pastikan siswa ini memang siswamu, lalu coba lagi.' })
      return
    }
    const who = students.find((s) => s.id === student)?.full_name ?? 'siswa'
    setMessage({ ok: true, text: `${kind === 'lesson' ? 'Sesi' : 'Ujian'} ${subject} buat ${who} tersimpan!` })
    setNote('')
    onSaved()
  }

  if (!loading && students.length === 0) {
    return (
      <div className="min-w-0 flex-[1_1_320px]">
        <EmptyState compact title="Belum ada siswa" body="Siswa yang terhubung ke akunmu bakal muncul di sini. Hubungi tim teach'u buat menambahkan." />
      </div>
    )
  }

  return (
    <Card as="section" className="flex min-w-0 flex-[1_1_320px] flex-col p-5" aria-labelledby="tambah-h">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <h2 id="tambah-h" className={h2}>
          Tambah ke kalender
        </h2>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <SelectField label="Jenis" value={kind} onChange={(e) => setKind(e.target.value as 'lesson' | 'exam')}>
            <option value="lesson">Sesi les</option>
            <option value="exam">Ujian</option>
          </SelectField>
          <SelectField label="Siswa" value={student} onChange={(e) => setStudentId(e.target.value)} disabled={loading}>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name}
              </option>
            ))}
          </SelectField>
          <TextField label="Tanggal" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          {kind === 'lesson' ? (
            <TextField label="Jam" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          ) : (
            <SelectField label="Jenis ujian" value={examType} onChange={(e) => setExamType(e.target.value as Exam['type'])}>
              {EXAM_TYPES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </SelectField>
          )}
          <SelectField label="Mapel" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s.name}>{s.name}</option>
            ))}
          </SelectField>
          {kind === 'lesson' && (
            <SelectField label="Mode" value={mode} onChange={(e) => setMode(e.target.value as 'Online' | 'Onsite')}>
              <option>Online</option>
              <option>Onsite</option>
            </SelectField>
          )}
          <TextField
            label={kind === 'lesson' ? 'Topik (opsional)' : 'Cakupan (opsional)'}
            className="min-[420px]:col-span-2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={kind === 'lesson' ? 'mis. Hukum Newton' : 'mis. Bab 1–3'}
          />
        </div>
        <Button type="submit" disabled={saving || loading} className="self-start">
          {saving ? 'Menyimpan…' : 'Simpan jadwal'}
        </Button>
        {message && (
          <p role="status" className={cn('m-0 text-sm font-bold', message.ok ? 'text-success' : 'text-[#B91C1C]')}>
            {message.text}
          </p>
        )}
      </form>
    </Card>
  )
}
