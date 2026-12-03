// Queries and derived numbers for the student app (dashboard, lessons, calendar).
// Row Level Security decides what comes back: a student gets their own rows,
// a tutor gets the rows of every student linked to them in tutor_students.

import { addDays, countdown, daysBetween, minutesBetween, nowHm, todayYmd, weekStart } from './dates'
import { supabase } from './supabase'
import type { Exam, Lesson, Resource } from './types'

export type PersonName = { full_name: string } | null

export type LessonRow = Lesson & { tutor: PersonName; student: PersonName }
export type ExamRow = Exam & { student: PersonName }
export type StudentOption = { id: string; full_name: string; grade: string | null }

const LESSON_SELECT =
  '*, tutor:profiles!lessons_tutor_id_fkey(full_name), student:profiles!lessons_student_id_fkey(full_name)'
const EXAM_SELECT = '*, student:profiles!exams_student_id_fkey(full_name)'

/** Lessons visible to the signed-in user. Pass studentId to limit to one student. */
export async function fetchLessons(studentId?: string): Promise<LessonRow[]> {
  let q = supabase.from('lessons').select(LESSON_SELECT).order('date', { ascending: false }).order('start_time', { ascending: false })
  if (studentId) q = q.eq('student_id', studentId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as LessonRow[]
}

/** Exams visible to the signed-in user. Pass studentId to limit to one student. */
export async function fetchExams(studentId?: string): Promise<ExamRow[]> {
  let q = supabase.from('exams').select(EXAM_SELECT).order('date', { ascending: true })
  if (studentId) q = q.eq('student_id', studentId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as ExamRow[]
}

/** Students linked to the signed-in tutor. */
export async function fetchMyStudents(tutorId: string): Promise<StudentOption[]> {
  const { data, error } = await supabase
    .from('tutor_students')
    .select('student:profiles!tutor_students_student_id_fkey(id, full_name, grade)')
    .eq('tutor_id', tutorId)
  if (error) throw error
  const rows = (data ?? []) as unknown as { student: StudentOption | null }[]
  return rows
    .map((r) => r.student)
    .filter((s): s is StudentOption => !!s)
    .sort((a, b) => a.full_name.localeCompare(b.full_name, 'id'))
}

export async function fetchLessonResources(lessonId: string): Promise<Resource[]> {
  const { data, error } = await supabase.from('resources').select('*').eq('lesson_id', lessonId).order('created_at')
  if (error) throw error
  return (data ?? []) as Resource[]
}

/** Signed links to the private "resources" bucket stay valid for 1 hour. */
const SIGNED_URL_SECONDS = 60 * 60

/** Signed link to a PDF. With downloadName the file is served as an attachment (saves instead of opening). */
export async function signedResourceUrl(filePath: string, downloadName?: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from('resources')
    .createSignedUrl(filePath, SIGNED_URL_SECONDS, downloadName ? { download: downloadName } : undefined)
  if (error || !data) throw error ?? new Error('Gagal membuat link file')
  return data.signedUrl
}

/**
 * Opens a resource PDF in a new tab. The tab is opened before the (async) signed URL exists,
 * so pop-up blockers still treat it as a click; it is closed again if signing fails.
 */
export async function openResource(filePath: string): Promise<void> {
  const tab = window.open('', '_blank')
  try {
    const url = await signedResourceUrl(filePath)
    if (tab) {
      tab.opener = null
      tab.location.href = url
    } else {
      window.location.assign(url)
    }
  } catch (e) {
    tab?.close()
    throw e
  }
}

/** Downloads a resource PDF (served as an attachment, so the current page stays put). */
export async function downloadResource(filePath: string, title: string): Promise<void> {
  const safe = title.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'teachu'
  window.location.assign(await signedResourceUrl(filePath, `${safe}.pdf`))
}

// ---------------------------------------------------------------------
// Derived numbers
// ---------------------------------------------------------------------

/** Lessons without a time range count as one 90-minute session. */
export const DEFAULT_LESSON_MINUTES = 90

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

export const doneLessons = (lessons: LessonRow[]) =>
  lessons.filter((l) => l.status === 'done').sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

export const scoredExams = (exams: ExamRow[]) => exams.filter((e) => e.score != null)

/** Exams not yet taken, today or later, soonest first. */
export function upcomingExams(exams: ExamRow[], today = todayYmd()) {
  return exams.filter((e) => e.score == null && e.date >= today).sort((a, b) => a.date.localeCompare(b.date))
}

/** Next scheduled lesson that hasn't ended yet. */
export function nextLesson(lessons: LessonRow[], today = todayYmd(), now = nowHm()): LessonRow | null {
  const future = lessons
    .filter((l) => l.status === 'scheduled')
    .filter((l) => l.date > today || (l.date === today && (l.end_time ?? l.start_time ?? '23:59') >= now))
    .sort((a, b) => (a.date + (a.start_time ?? '')).localeCompare(b.date + (b.start_time ?? '')))
  return future[0] ?? null
}

/** Every score the student has: quiz scores of done lessons plus exam scores. */
function allScores(lessons: LessonRow[], exams: ExamRow[]) {
  return [
    ...doneLessons(lessons)
      .filter((l) => l.quiz_score != null)
      .map((l) => ({ date: l.date, subject: l.subject, score: l.quiz_score as number })),
    ...scoredExams(exams).map((e) => ({ date: e.date, subject: e.subject, score: e.score as number })),
  ]
}

export type Stat = { value: string; label: string; note?: string }

export function dashboardStats(lessons: LessonRow[], exams: ExamRow[], today = todayYmd()): Stat[] {
  const done = doneLessons(lessons)
  const scores = allScores(lessons, exams)

  // average score, with the change versus the 30 days before the last 30
  const mean = avg(scores.map((s) => s.score))
  const recent = avg(scores.filter((s) => s.date > addDays(today, -30)).map((s) => s.score))
  const before = avg(scores.filter((s) => s.date <= addDays(today, -30) && s.date > addDays(today, -60)).map((s) => s.score))
  let avgNote: string | undefined
  if (recent != null && before != null) {
    const d = Math.round(recent - before)
    avgNote = d > 0 ? `+${d} dari bulan lalu` : d < 0 ? `${d} dari bulan lalu` : 'Sama kayak bulan lalu'
  }

  // sessions
  const thisWeek = weekStart(today)
  const doneThisWeek = done.filter((l) => l.date >= thisWeek).length

  // hours
  const minutes = done.reduce((sum, l) => sum + (minutesBetween(l.start_time, l.end_time) ?? DEFAULT_LESSON_MINUTES), 0)
  const hours = minutes / 60
  const hoursLabel = `${hours.toLocaleString('id-ID', { maximumFractionDigits: 1 })} j`

  // nearest exam
  const nearest = upcomingExams(exams, today)[0]
  const streak = weeklyStreak(done, today)

  return [
    { value: mean == null ? '–' : String(Math.round(mean)), label: 'Rata-rata nilai', note: avgNote },
    { value: String(done.length), label: 'Sesi selesai', note: doneThisWeek ? `${doneThisWeek} minggu ini` : undefined },
    { value: hoursLabel, label: 'Jam belajar' },
    { value: `${streak} mgg`, label: 'Streak', note: streak >= 2 ? 'Nggak bolong!' : undefined },
    nearest
      ? { value: countdown(daysBetween(today, nearest.date)), label: 'Ujian terdekat', note: `${nearest.type} ${nearest.subject}` }
      : { value: '–', label: 'Ujian terdekat', note: 'Belum ada jadwal' },
  ]
}

/**
 * Consecutive Monday-start weeks with at least one done lesson, counting back from this week.
 * A quiet current week doesn't break the streak yet: counting then starts from last week.
 */
export function weeklyStreak(done: LessonRow[], today = todayYmd()): number {
  const weeks = new Set(done.map((l) => weekStart(l.date)))
  let week = weekStart(today)
  if (!weeks.has(week)) week = addDays(week, -7)
  let n = 0
  while (weeks.has(week)) {
    n++
    week = addDays(week, -7)
  }
  return n
}

export type TrendPoint = { week: string; label: string; score: number | null }

/** Average quiz score per week for the last 6 weeks (this week included). */
export function quizTrend(lessons: LessonRow[], today = todayYmd(), weeks = 6): TrendPoint[] {
  const first = addDays(weekStart(today), -7 * (weeks - 1))
  const done = doneLessons(lessons).filter((l) => l.quiz_score != null && l.date >= first)
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(first, 7 * i)
    const end = addDays(start, 7)
    const s = avg(done.filter((l) => l.date >= start && l.date < end).map((l) => l.quiz_score as number))
    return { week: start, label: `Mg ${i + 1}`, score: s == null ? null : Math.round(s) }
  })
}

/** Average of all scores (quiz + exam) per subject, best first. */
export function subjectAverages(lessons: LessonRow[], exams: ExamRow[]) {
  const by = new Map<string, number[]>()
  for (const s of allScores(lessons, exams)) by.set(s.subject, [...(by.get(s.subject) ?? []), s.score])
  return [...by.entries()]
    .map(([subject, xs]) => ({ subject, score: Math.round(avg(xs) as number) }))
    .sort((a, b) => b.score - a.score)
}

export type ExamProgressRow = ExamRow & { delta: number | null; prevType: string | null }

/** Scored exams grouped by subject (oldest first within a subject), each with its change vs the previous one. */
export function examProgress(exams: ExamRow[]): ExamProgressRow[] {
  const sorted = scoredExams(exams).sort((a, b) => a.subject.localeCompare(b.subject, 'id') || a.date.localeCompare(b.date))
  return sorted.map((e, i) => {
    const prev = i > 0 && sorted[i - 1].subject === e.subject ? sorted[i - 1] : null
    return { ...e, delta: prev ? (e.score as number) - (prev.score as number) : null, prevType: prev?.type ?? null }
  })
}

export function biggestImprovement(rows: ExamProgressRow[]) {
  const best = rows.filter((r) => r.delta != null && r.delta > 0).sort((a, b) => (b.delta as number) - (a.delta as number))[0]
  return best ?? null
}

// ---------------------------------------------------------------------
// Resource bank
// ---------------------------------------------------------------------

/** lesson is null when the resource isn't tied to a lesson, or the lesson belongs to someone else (RLS). */
export type ResourceRow = Resource & { lesson: { date: string; topic: string } | null }

export async function fetchResources(): Promise<ResourceRow[]> {
  const { data, error } = await supabase
    .from('resources')
    .select('*, lesson:lessons(date, topic)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as ResourceRow[]
}
