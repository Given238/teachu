import { useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/context'
import { Button, ButtonLink } from '../../components/Button'
import { Card } from '../../components/Card'
import { EmptyState } from '../../components/EmptyState'
import { SelectField, TextAreaField, TextField } from '../../components/Field'
import { Pill } from '../../components/Pill'
import { Toast } from '../../components/Toast'
import { cn } from '../../lib/cn'
import { fmtDayMonth, todayYmd } from '../../lib/dates'
import { fetchExams, fetchLessons, fetchMyStudents, type ExamRow, type LessonRow, type StudentOption } from '../../lib/learning'
import { getSubject, SUBJECTS } from '../../lib/subjects'
import {
  friendlyWriteError,
  insertDoneLesson,
  insertExam,
  parseScore,
  pdfProblem,
  saveExamScore,
  uploadResource,
} from '../../lib/tutorActions'
import type { Exam, Resource } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { useToast } from '../../lib/useToast'
import { usePageMeta } from '../../lib/usePageMeta'
import { ErrorPanel, PageHeader } from './ui'

const EXAM_TYPES: Exam['type'][] = ['UH', 'PTS', 'PAS', 'Try out']
const GRADES = ['7', '8', '9', '10']
const RESOURCE_TYPES: { value: Resource['type']; label: string }[] = [
  { value: 'materi', label: 'Materi PDF' },
  { value: 'past_paper', label: 'Past paper' },
  { value: 'latihan', label: 'Latihan soal' },
]
const formH2 = 'm-0 font-heading text-lg font-semibold'

type PanelData = { students: StudentOption[]; lessons: LessonRow[]; exams: ExamRow[] }
type Notify = (text: string, tone?: 'ok' | 'error', celebrate?: boolean) => void

/** The subject this tutor teaches most (from their own lessons), else the first one. */
function defaultSubject(lessons: LessonRow[], tutorId: string | undefined) {
  const counts = new Map<string, number>()
  for (const l of lessons) if (l.tutor_id === tutorId) counts.set(l.subject, (counts.get(l.subject) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? SUBJECTS[0].name
}

/**
 * True when this score beats the student's previous score in the same subject
 * (the latest scored exam dated on or before this one, ignoring the exam itself).
 */
function beatsPrevious(exams: ExamRow[], e: { id?: string; student_id: string; subject: string; date: string }, score: number) {
  const prev = exams
    .filter((x) => x.id !== e.id && x.student_id === e.student_id && x.subject === e.subject && x.score != null && x.date <= e.date)
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  return prev ? score > (prev.score as number) : false
}

export default function TutorPanel() {
  usePageMeta('Panel tutor', 'Catat sesi, input nilai ujian, dan unggah file. Semua langsung muncul di dashboard siswa.')
  const { user } = useAuth()
  const uid = user?.id
  const { toast, show, clear } = useToast()
  const { data, loading, error, reload } = useAsync<PanelData | null>(async () => {
    if (!uid) return null
    const [students, lessons, exams] = await Promise.all([fetchMyStudents(uid), fetchLessons(), fetchExams()])
    return { students, lessons, exams }
  }, [uid])

  const students = data?.students ?? []
  const subject = defaultSubject(data?.lessons ?? [], uid)

  return (
    <>
      <PageHeader title="Panel tutor" subtitle="Catat sesi, input nilai, dan unggah file. Semua langsung muncul di dashboard siswa." />

      {error && <ErrorPanel onRetry={reload} />}

      {!error && !loading && students.length === 0 && (
        <EmptyState
          title="Belum ada siswa nih"
          body="Siswa yang terhubung ke akunmu bakal muncul di sini. Hubungi tim teach'u buat menghubungkan siswa ke akunmu."
          mood="think"
        />
      )}

      {!error && (loading || students.length > 0) && uid && (
        <>
          <div className="flex flex-wrap items-start gap-5">
            <LessonForm key={data ? 'lesson-ready' : 'lesson-loading'} tutorId={uid} students={students} loading={loading} defaultSubjectName={subject} notify={show} onSaved={reload} />
            <BankForm key={data ? 'bank-ready' : 'bank-loading'} tutorId={uid} loading={loading} defaultSubjectName={subject} notify={show} />
          </div>
          <ExamsSection
            key={data ? 'exams-ready' : 'exams-loading'}
            students={students}
            exams={data?.exams ?? []}
            loading={loading}
            defaultSubjectName={subject}
            notify={show}
            onSaved={reload}
          />
          <StudentsTable students={students} lessons={data?.lessons ?? []} exams={data?.exams ?? []} loading={loading} />
        </>
      )}

      <Toast toast={toast} onDone={clear} />
    </>
  )
}

function FormError({ text }: { text: string | null }) {
  if (!text) return null
  return (
    <p role="alert" className="m-0 rounded-xl bg-[#FFE1E1] px-3.5 py-2.5 text-sm font-bold text-[#8A1212]">
      {text}
    </p>
  )
}

function StudentSelect({ students, value, onChange, disabled }: { students: StudentOption[]; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <SelectField label="Siswa" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
      <option value="">Pilih siswa…</option>
      {students.map((s) => (
        <option key={s.id} value={s.id}>
          {s.full_name}
          {s.grade ? ` (kelas ${s.grade})` : ''}
        </option>
      ))}
    </SelectField>
  )
}

function SubjectSelect({ value, onChange, label = 'Mapel' }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <SelectField label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {SUBJECTS.map((s) => (
        <option key={s.name}>{s.name}</option>
      ))}
    </SelectField>
  )
}

function FileField({ label, file, onChange, inputKey }: { label: string; file: File | null; onChange: (f: File | null) => void; inputKey: number }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-semibold">
      {label}
      <input
        key={inputKey}
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        className="rounded-[14px] border border-dashed border-[#B29785] bg-white p-3 font-normal file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-blush file:px-3 file:py-1.5 file:font-bold file:text-ink"
      />
      <span className="font-normal text-muted">
        {file ? `${file.name} · ${(file.size / 1024 / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB` : 'PDF, maksimal 10 MB'}
      </span>
    </label>
  )
}

// ---------------------------------------------------------------------
// 1. Catat sesi baru
// ---------------------------------------------------------------------

function LessonForm({
  tutorId,
  students,
  loading,
  defaultSubjectName,
  notify,
  onSaved,
}: {
  tutorId: string
  students: StudentOption[]
  loading: boolean
  defaultSubjectName: string
  notify: Notify
  onSaved: () => void
}) {
  const [studentId, setStudentId] = useState('')
  const [date, setDate] = useState(todayYmd())
  const [subject, setSubject] = useState(defaultSubjectName)
  const [mode, setMode] = useState<'Online' | 'Onsite'>('Online')
  const [topic, setTopic] = useState('')
  const [summary, setSummary] = useState('')
  const [note, setNote] = useState('')
  const [score, setScore] = useState('')
  const [homework, setHomework] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0)
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const quiz = parseScore(score)
    const issue =
      (!studentId && 'Pilih siswanya dulu, ya.') ||
      (!date && 'Tanggal sesinya belum diisi.') ||
      (date > todayYmd() && 'Sesi yang dicatat harus sudah lewat. Buat jadwal ke depan lewat Kalender.') ||
      (!topic.trim() && 'Topik sesinya belum diisi.') ||
      (Number.isNaN(quiz) && 'Nilai kuis harus angka bulat 0–100.') ||
      pdfProblem(file)
    setProblem(issue || null)
    if (issue) return

    setSaving(true)
    try {
      const lessonId = await insertDoneLesson({
        studentId,
        date,
        subject,
        mode,
        topic: topic.trim(),
        summary: summary.split('\n').map((s) => s.trim()).filter(Boolean),
        tutorNote: note.trim() || null,
        quizScore: quiz,
        homework: homework.trim() || null,
      })
      let fileNote = ''
      if (file) {
        try {
          await uploadResource({
            tutorId,
            file,
            title: topic.trim(),
            type: 'materi',
            subject,
            grade: students.find((s) => s.id === studentId)?.grade ?? null,
            lessonId,
          })
        } catch (err) {
          fileNote = ` Tapi PDF-nya gagal diunggah: ${friendlyWriteError(err)}`
        }
      }
      notify(fileNote ? `Sesi tersimpan!${fileNote}` : 'Tersimpan! Sesinya udah muncul di dashboard siswa.', fileNote ? 'error' : 'ok')
      setTopic('')
      setSummary('')
      setNote('')
      setScore('')
      setHomework('')
      setFile(null)
      setFileKey((k) => k + 1)
      onSaved()
    } catch (err) {
      setProblem(friendlyWriteError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="section" className="flex min-w-0 flex-[3_1_400px] flex-col p-5 sm:p-6" aria-labelledby="sesi-h">
      <form onSubmit={submit} noValidate className="flex flex-col gap-3.5">
        <h2 id="sesi-h" className={formH2}>
          Catat sesi baru
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
          <StudentSelect students={students} value={studentId} onChange={setStudentId} disabled={loading} />
          <TextField label="Tanggal" type="date" value={date} max={todayYmd()} onChange={(e) => setDate(e.target.value)} />
          <SubjectSelect value={subject} onChange={setSubject} />
          <SelectField label="Mode" value={mode} onChange={(e) => setMode(e.target.value as 'Online' | 'Onsite')}>
            <option>Online</option>
            <option>Onsite</option>
          </SelectField>
        </div>
        <TextField label="Topik" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="mis. Fungsi kuadrat & grafik" />
        <TextAreaField
          label="Ringkasan materi (satu poin per baris)"
          rows={4}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder={'Bentuk umum fungsi kuadrat\nTitik puncak\nMenggambar grafik'}
        />
        <TextAreaField label="Catatan untuk siswa" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
          <TextField label="Nilai kuis (0–100)" type="number" inputMode="numeric" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} />
          <TextField label="PR" value={homework} onChange={(e) => setHomework(e.target.value)} placeholder="mis. LKS hal. 42 no. 1–5" />
        </div>
        <FileField label="Lampiran PDF (opsional)" file={file} onChange={setFile} inputKey={fileKey} />
        <FormError text={problem} />
        <Button type="submit" disabled={saving || loading} className="self-start">
          {saving ? 'Menyimpan…' : 'Simpan sesi'}
        </Button>
      </form>
    </Card>
  )
}

// ---------------------------------------------------------------------
// 2. Unggah ke bank
// ---------------------------------------------------------------------

function BankForm({ tutorId, loading, defaultSubjectName, notify }: { tutorId: string; loading: boolean; defaultSubjectName: string; notify: Notify }) {
  const [title, setTitle] = useState('')
  const [type, setType] = useState<Resource['type']>('materi')
  const [subject, setSubject] = useState(defaultSubjectName)
  const [grade, setGrade] = useState('10')
  const [file, setFile] = useState<File | null>(null)
  const [fileKey, setFileKey] = useState(0)
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const issue = (!title.trim() && 'Judul file-nya belum diisi.') || (!file && 'Pilih file PDF-nya dulu, ya.') || pdfProblem(file)
    setProblem(issue || null)
    if (issue || !file) return
    setSaving(true)
    try {
      await uploadResource({ tutorId, file, title: title.trim(), type, subject, grade })
      notify('Tersimpan! File-nya udah masuk bank materi.')
      setTitle('')
      setFile(null)
      setFileKey((k) => k + 1)
    } catch (err) {
      setProblem(friendlyWriteError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="section" className="flex min-w-0 flex-[2_1_300px] flex-col p-5 sm:p-6" aria-labelledby="bank-h">
      <form onSubmit={submit} noValidate className="flex flex-col gap-3.5">
        <h2 id="bank-h" className={formH2}>
          Unggah ke bank
        </h2>
        <TextField label="Judul" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="mis. 20 Soal Fungsi Kuadrat" />
        <SelectField label="Jenis" value={type} onChange={(e) => setType(e.target.value as Resource['type'])}>
          {RESOURCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </SelectField>
        <div className="grid grid-cols-2 gap-3">
          <SubjectSelect value={subject} onChange={setSubject} />
          <SelectField label="Kelas" value={grade} onChange={(e) => setGrade(e.target.value)}>
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </SelectField>
        </div>
        <FileField label="File PDF" file={file} onChange={setFile} inputKey={fileKey} />
        <FormError text={problem} />
        <Button type="submit" variant="dark" disabled={saving || loading} className="self-start">
          {saving ? 'Mengunggah…' : 'Unggah'}
        </Button>
      </form>
    </Card>
  )
}

// ---------------------------------------------------------------------
// 3. Ujian siswa
// ---------------------------------------------------------------------

function ExamsSection({
  students,
  exams,
  loading,
  defaultSubjectName,
  notify,
  onSaved,
}: {
  students: StudentOption[]
  exams: ExamRow[]
  loading: boolean
  defaultSubjectName: string
  notify: Notify
  onSaved: () => void
}) {
  const [studentId, setStudentId] = useState('')
  const [type, setType] = useState<Exam['type']>('UH')
  const [subject, setSubject] = useState(defaultSubjectName)
  const [date, setDate] = useState('')
  const [scope, setScope] = useState('')
  const [score, setScore] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const value = parseScore(score)
    const issue =
      (!studentId && 'Pilih siswanya dulu, ya.') ||
      (!date && 'Tanggal ujiannya belum diisi.') ||
      (Number.isNaN(value) && 'Nilai harus angka bulat 0–100 (atau kosongin kalau belum ada).') ||
      (value != null && date > todayYmd() && 'Ujian di masa depan belum bisa dikasih nilai. Kosongin dulu nilainya.')
    setProblem(issue || null)
    if (issue) return
    setSaving(true)
    try {
      await insertExam({ studentId, type, subject, date, scope: scope.trim() || null, score: value })
      const up = value != null && beatsPrevious(exams, { student_id: studentId, subject, date }, value)
      notify(up ? `Tersimpan! Nilai ${subject} naik, mantap!` : 'Tersimpan! Ujiannya udah masuk kalender siswa.', 'ok', up)
      setScope('')
      setScore('')
      onSaved()
    } catch (err) {
      setProblem(friendlyWriteError(err))
    } finally {
      setSaving(false)
    }
  }

  const rows = [...exams].sort((a, b) => {
    // not-yet-scored first (soonest first), then scored (newest first)
    if ((a.score == null) !== (b.score == null)) return a.score == null ? -1 : 1
    return a.score == null ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
  })

  return (
    <Card as="section" className="flex flex-col gap-4 p-5 sm:p-6" aria-labelledby="ujian-h">
      <div>
        <h2 id="ujian-h" className={formH2}>
          Ujian siswa
        </h2>
        <p className="mt-1 mb-0 text-sm text-muted">Tambah jadwal ujian, lalu isi nilainya setelah hasil keluar. Muncul di dashboard siswa.</p>
      </div>
      <form onSubmit={submit} noValidate className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] items-end gap-3">
        <StudentSelect students={students} value={studentId} onChange={setStudentId} disabled={loading} />
        <SelectField label="Jenis ujian" value={type} onChange={(e) => setType(e.target.value as Exam['type'])}>
          {EXAM_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </SelectField>
        <SubjectSelect value={subject} onChange={setSubject} />
        <TextField label="Tanggal" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <TextField label="Materi diujikan" value={scope} onChange={(e) => setScope(e.target.value)} placeholder="mis. Bab 1–3" />
        <TextField label="Nilai (opsional)" type="number" inputMode="numeric" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} />
        <Button type="submit" disabled={saving || loading}>
          {saving ? 'Menyimpan…' : 'Tambah ujian'}
        </Button>
      </form>
      <FormError text={problem} />

      {loading ? (
        <div aria-hidden="true" className="h-40 animate-pulse rounded-2xl bg-cream" />
      ) : rows.length === 0 ? (
        <EmptyState compact title="Belum ada ujian" body="Tambah jadwal UH, PTS, atau PAS siswamu lewat form di atas." mood="idle" />
      ) : (
        <div className="relative overflow-x-auto rounded-2xl border border-cream-deep" tabIndex={0} role="region" aria-label="Tabel ujian siswa">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-muted">
                {['Tanggal', 'Ujian', 'Siswa', 'Status', 'Nilai'].map((h) => (
                  <th key={h} scope="col" className="border-b border-line px-3 py-2.5 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <ExamRowView key={x.id} exam={x} exams={exams} notify={notify} onSaved={onSaved} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function ExamRowView({ exam: x, exams, notify, onSaved }: { exam: ExamRow; exams: ExamRow[]; notify: Notify; onSaved: () => void }) {
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const done = x.score != null
  const name = `${x.type} ${x.subject}`
  const future = x.date > todayYmd()

  async function save() {
    const score = parseScore(value)
    if (score == null || Number.isNaN(score)) {
      setProblem('Isi angka 0–100')
      return
    }
    setProblem(null)
    setSaving(true)
    try {
      await saveExamScore(x.id, score)
      const up = beatsPrevious(exams, x, score)
      notify(up ? `Tersimpan! Nilai ${x.subject} ${x.student?.full_name ?? ''} naik, keren!` : 'Tersimpan!', 'ok', up)
      onSaved()
    } catch (err) {
      notify(friendlyWriteError(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <tr>
      <td className="border-b border-cream-deep px-3 py-2.5 whitespace-nowrap">{fmtDayMonth(x.date)}</td>
      <td className="border-b border-cream-deep px-3 py-2.5 font-bold">
        {name}
        {x.scope && <span className="block text-xs font-normal text-muted">{x.scope}</span>}
      </td>
      <td className="border-b border-cream-deep px-3 py-2.5">{x.student?.full_name ?? '–'}</td>
      <td className="border-b border-cream-deep px-3 py-2.5">
        <Pill bg={done ? '#D1FAE5' : '#FDE68A'}>{done ? 'Selesai' : 'Terjadwal'}</Pill>
      </td>
      <td className="border-b border-cream-deep px-3 py-2.5">
        {done ? (
          <strong>{x.score}</strong>
        ) : (
          <form
            className="flex flex-wrap items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label={`Nilai ${name} ${x.student?.full_name ?? ''}`}
              aria-invalid={problem ? true : undefined}
              placeholder="0–100"
              disabled={future}
              title={future ? 'Nilai bisa diisi setelah tanggal ujian' : undefined}
              className={cn(
                'min-h-10 w-20 rounded-lg border bg-white px-2.5 text-ink disabled:bg-cream disabled:text-muted',
                problem ? 'border-[#B91C1C]' : 'border-line-strong',
              )}
            />
            <button
              type="submit"
              disabled={saving || future}
              className="min-h-10 cursor-pointer rounded-lg border border-primary bg-white px-3 font-bold text-primary hover:bg-blush disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? '…' : 'Simpan'}
            </button>
            {problem && <span className="w-full text-xs font-bold text-[#B91C1C]">{problem}</span>}
            {future && !problem && <span className="w-full text-xs text-muted">Bisa diisi setelah ujian</span>}
          </form>
        )}
      </td>
    </tr>
  )
}

// ---------------------------------------------------------------------
// 4. Siswaku
// ---------------------------------------------------------------------

function StudentsTable({ students, lessons, exams, loading }: { students: StudentOption[]; lessons: LessonRow[]; exams: ExamRow[]; loading: boolean }) {
  const rows = students.map((s) => {
    const mine = lessons.filter((l) => l.student_id === s.id)
    const done = mine.filter((l) => l.status === 'done')
    const scores = [
      ...done.filter((l) => l.quiz_score != null).map((l) => l.quiz_score as number),
      ...exams.filter((e) => e.student_id === s.id && e.score != null).map((e) => e.score as number),
    ]
    const subjects = [...new Set([...mine.map((l) => l.subject), ...exams.filter((e) => e.student_id === s.id).map((e) => e.subject)])]
    return {
      ...s,
      subjects: subjects.map((x) => getSubject(x)?.short ?? x).join(', ') || '–',
      sessions: done.length,
      avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    }
  })

  return (
    <Card as="section" className="flex flex-col gap-3 p-5 sm:p-6" aria-labelledby="siswa-h">
      <h2 id="siswa-h" className={formH2}>
        Siswaku
      </h2>
      {loading ? (
        <div aria-hidden="true" className="h-32 animate-pulse rounded-2xl bg-cream" />
      ) : (
        <div className="relative overflow-x-auto rounded-2xl border border-cream-deep" tabIndex={0} role="region" aria-label="Tabel siswaku">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-muted">
                {['Nama', 'Kelas', 'Mapel', 'Sesi', 'Rata-rata'].map((h) => (
                  <th key={h} scope="col" className="border-b border-line px-3 py-2.5 font-bold">
                    {h}
                  </th>
                ))}
                <th scope="col" className="border-b border-line px-3 py-2.5">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="border-b border-cream-deep px-3 py-3 font-bold">{s.full_name}</td>
                  <td className="border-b border-cream-deep px-3 py-3">{s.grade ?? '–'}</td>
                  <td className="border-b border-cream-deep px-3 py-3">{s.subjects}</td>
                  <td className="border-b border-cream-deep px-3 py-3">{s.sessions}</td>
                  <td className="border-b border-cream-deep px-3 py-3">{s.avg ?? '–'}</td>
                  <td className="border-b border-cream-deep px-3 py-2 text-right">
                    <ButtonLink to={`/app?student=${s.id}`} variant="ghost" className="min-h-10 px-3 py-1.5 text-sm whitespace-nowrap" aria-label={`Lihat dashboard ${s.full_name}`}>
                      Lihat dashboard
                    </ButtonLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
