// Writes made from the tutor panel. Every write is also checked by Row Level Security:
// a tutor can only write lessons/exams for students linked to them in tutor_students.

import { supabase } from './supabase'
import type { Exam, Profile, Resource } from './types'

export const MAX_PDF_BYTES = 10 * 1024 * 1024

/** Friendly Indonesian message for a picked file, or null when it's fine. */
export function pdfProblem(file: File | null | undefined): string | null {
  if (!file) return null
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'File harus PDF, ya.'
  if (file.size > MAX_PDF_BYTES) return 'File-nya kegedean. Maksimal 10 MB.'
  if (file.size === 0) return 'File-nya kosong. Coba pilih ulang.'
  return null
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file'

/** Uploads a PDF to the private "resources" bucket under the tutor's own folder and adds its resources row. */
export async function uploadResource(input: {
  tutorId: string
  file: File
  title: string
  type: Resource['type']
  subject: string
  grade: string | null
  lessonId?: string | null
}): Promise<void> {
  const path = `${input.tutorId}/${Date.now()}-${slug(input.title)}.pdf`
  const { error: upError } = await supabase.storage
    .from('resources')
    .upload(path, input.file, { contentType: 'application/pdf', upsert: false })
  if (upError) throw upError

  const { error } = await supabase.from('resources').insert({
    title: input.title,
    type: input.type,
    subject: input.subject,
    grade: input.grade,
    file_path: path,
    size_bytes: input.file.size,
    lesson_id: input.lessonId ?? null,
  })
  if (error) {
    // don't leave an orphan file behind
    await supabase.storage.from('resources').remove([path])
    throw error
  }
}

export async function insertDoneLesson(input: {
  studentId: string
  date: string
  subject: string
  mode: 'Online' | 'Onsite'
  topic: string
  summary: string[]
  tutorNote: string | null
  quizScore: number | null
  homework: string | null
}): Promise<string> {
  const { data, error } = await supabase
    .from('lessons')
    .insert({
      student_id: input.studentId,
      date: input.date,
      subject: input.subject,
      mode: input.mode,
      topic: input.topic,
      summary: input.summary,
      tutor_note: input.tutorNote,
      quiz_score: input.quizScore,
      homework: input.homework,
      status: 'done',
    })
    .select('id')
    .single()
  if (error) throw error
  return (data as { id: string }).id
}

export async function insertExam(input: {
  studentId: string
  type: Exam['type']
  subject: string
  date: string
  scope: string | null
  score: number | null
}): Promise<string> {
  const { data, error } = await supabase
    .from('exams')
    .insert({
      student_id: input.studentId,
      type: input.type,
      subject: input.subject,
      date: input.date,
      scope: input.scope,
      score: input.score,
    })
    .select('id')
    .single()
  if (error) throw error
  return (data as { id: string }).id
}

export async function saveExamScore(examId: string, score: number): Promise<void> {
  const { data, error } = await supabase.from('exams').update({ score }).eq('id', examId).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('Ujian ini bukan milik siswamu')
}

/** Profile of one of the tutor's students (RLS only returns it when they're linked). */
export async function fetchStudentProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return (data as Profile | null) ?? null
}

/** "85" → 85; "" → null; anything outside 0–100 or not a whole number → NaN. */
export function parseScore(raw: string): number | null {
  const t = raw.trim()
  if (!t) return null
  const n = Number(t)
  return Number.isInteger(n) && n >= 0 && n <= 100 ? n : Number.NaN
}

/** Turns a Supabase/network error into Indonesian copy for a toast or form message. */
export function friendlyWriteError(e: unknown): string {
  const msg = (e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e)).toLowerCase()
  if (msg.includes('row-level security') || msg.includes('violates') || msg.includes('bukan milik'))
    return 'Kamu nggak punya akses buat menyimpan ini. Pastikan siswanya memang siswamu.'
  if (msg.includes('payload too large') || msg.includes('maximum allowed size')) return 'File-nya kegedean. Maksimal 10 MB.'
  if (msg.includes('mime') || msg.includes('invalid_mime_type')) return 'File harus PDF, ya.'
  if (msg.includes('failed to fetch') || msg.includes('network')) return 'Koneksi lagi bermasalah. Coba lagi sebentar.'
  return 'Gagal menyimpan. Coba lagi sebentar, ya.'
}
