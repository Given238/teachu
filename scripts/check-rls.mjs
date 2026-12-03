// Checks Row Level Security against the live Supabase project using the seed demo accounts.
//   1. A student must NOT be able to write lessons, exams, resources, tutor_students,
//      tutor_profiles, their own role, or files in the "resources" bucket.
//   2. A tutor CAN do what the tutor panel does for a linked student (and cleans up after),
//      but can't write for a student who isn't theirs.
//
// Run (PowerShell):  $env:SEED_PASSWORD = '<demo password>'; node scripts/check-rls.mjs
// Run (bash):        SEED_PASSWORD='<demo password>' node scripts/check-rls.mjs
// Exits with code 1 if any check fails.

import { createClient } from '@supabase/supabase-js'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const env = { ...process.env }
if (existsSync(join(root, '.env.local'))) {
  for (const line of readFileSync(join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}
if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY) throw new Error('Supabase URL/key not found (.env.local)')
if (!env.SEED_PASSWORD) throw new Error('Set SEED_PASSWORD to the demo password')

const STUDENT_1 = 'b0000000-0000-4000-8000-000000000001' // linked to Callysta
const STUDENT_3 = 'b0000000-0000-4000-8000-000000000003' // NOT linked to Callysta
const CALLYSTA = 'a0000000-0000-4000-8000-000000000002'
const SEED_LESSON = 'c0000000-0000-4000-8000-000000000001'
const SEED_EXAM = 'd0000000-0000-4000-8000-000000000001'
const SEED_RESOURCE = 'e0000000-0000-4000-8000-000000000001'

async function login(email) {
  const c = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await c.auth.signInWithPassword({ email, password: env.SEED_PASSWORD })
  if (error) throw new Error(`login ${email}: ${error.message}`)
  return { c, id: data.user.id }
}

let failed = 0
const pass = (name, detail = '') => console.log(`  ✓ ${name}${detail ? `  (${detail})` : ''}`)
const fail = (name, detail = '') => {
  failed++
  console.log(`  ✗ ${name}${detail ? `  (${detail})` : ''}`)
}

/** A write is blocked when it errors, or when it touched zero rows. */
async function expectBlocked(name, run) {
  const { data, error } = await run()
  if (error) return pass(name, error.code ?? error.message)
  if (Array.isArray(data) && data.length === 0) return pass(name, '0 rows')
  fail(name, `went through: ${JSON.stringify(data).slice(0, 120)}`)
}
async function expectAllowed(name, run) {
  const { data, error } = await run()
  if (error) {
    fail(name, error.message)
    return null
  }
  if (Array.isArray(data) && data.length === 0) {
    fail(name, '0 rows')
    return null
  }
  pass(name)
  return data
}

// ---------------------------------------------------------------------
console.log('Student (siswa1) writes, all must be blocked:')
const { c: s, id: sid } = await login('siswa1@teachu.test')

await expectBlocked('insert lesson', () =>
  s.from('lessons').insert({ student_id: sid, tutor_id: sid, subject: 'Matematika', date: '2026-12-01', status: 'done', quiz_score: 100 }).select(),
)
await expectBlocked('update own lesson score', () => s.from('lessons').update({ quiz_score: 100 }).eq('id', SEED_LESSON).select())
await expectBlocked('delete own lesson', () => s.from('lessons').delete().eq('id', SEED_LESSON).select())

await expectBlocked('insert exam', () => s.from('exams').insert({ student_id: sid, type: 'UH', subject: 'Matematika', date: '2026-12-01', score: 100 }).select())
await expectBlocked('update own exam score', () => s.from('exams').update({ score: 100 }).eq('id', SEED_EXAM).select())
await expectBlocked('delete own exam', () => s.from('exams').delete().eq('id', SEED_EXAM).select())

await expectBlocked('insert resource', () =>
  s.from('resources').insert({ title: 'x', type: 'materi', subject: 'Matematika', file_path: 'demo/x.pdf' }).select(),
)
await expectBlocked('update resource', () => s.from('resources').update({ title: 'hacked' }).eq('id', SEED_RESOURCE).select())
await expectBlocked('delete resource', () => s.from('resources').delete().eq('id', SEED_RESOURCE).select())

await expectBlocked('insert tutor_students link', () => s.from('tutor_students').insert({ tutor_id: 'a0000000-0000-4000-8000-000000000001', student_id: sid }).select())
await expectBlocked('delete tutor_students link', () => s.from('tutor_students').delete().eq('student_id', sid).select())

await expectBlocked('insert tutor_profiles (become a public tutor)', () => s.from('tutor_profiles').insert({ id: sid, is_public: true }).select())
await expectBlocked('change own role to tutor', () => s.from('profiles').update({ role: 'tutor' }).eq('id', sid).select())

{
  const pdf = new Blob(['%PDF-1.4\n%%EOF\n'], { type: 'application/pdf' })
  const { error } = await s.storage.from('resources').upload(`${sid}/rls-test.pdf`, pdf, { contentType: 'application/pdf' })
  if (error) pass('upload to resources bucket', error.message)
  else {
    fail('upload to resources bucket', 'upload went through')
    await s.storage.from('resources').remove([`${sid}/rls-test.pdf`])
  }
  const { data } = await s.storage.from('resources').remove(['demo/ringkasan-fungsi-kuadrat.pdf'])
  if (!data?.length) pass('delete a file from resources bucket', 'nothing removed')
  else fail('delete a file from resources bucket', 'file was removed! re-run scripts/upload-seed-pdfs.mjs')
}

// sanity: the seed rows are untouched
{
  const { data: l } = await s.from('lessons').select('quiz_score').eq('id', SEED_LESSON).single()
  const { data: e } = await s.from('exams').select('score').eq('id', SEED_EXAM).single()
  const { data: me } = await s.from('profiles').select('role').eq('id', sid).single()
  if (l?.quiz_score === 70 && e?.score === 64 && me?.role === 'student') pass('seed rows unchanged')
  else fail('seed rows unchanged', JSON.stringify({ l, e, me }))
}
await s.auth.signOut()

// ---------------------------------------------------------------------
console.log('Tutor (callysta) panel actions:')
const { c: t } = await login('callysta@teachu.test')

await expectBlocked('insert lesson for a student who is not theirs', () =>
  t.from('lessons').insert({ student_id: STUDENT_3, subject: 'Matematika', date: '2026-12-01', status: 'done' }).select(),
)
await expectBlocked('insert exam for a student who is not theirs', () =>
  t.from('exams').insert({ student_id: STUDENT_3, type: 'UH', subject: 'Matematika', date: '2026-12-01' }).select(),
)
{
  const { data } = await t.from('profiles').select('id').eq('id', STUDENT_3)
  if (!data?.length) pass('cannot read profile of a student who is not theirs')
  else fail('cannot read profile of a student who is not theirs')
}

const lesson = await expectAllowed('insert done lesson for own student', () =>
  t
    .from('lessons')
    .insert({ student_id: STUDENT_1, subject: 'Matematika', topic: 'RLS test', date: '2026-12-01', status: 'done', summary: ['a', 'b'], quiz_score: 90 })
    .select('id'),
)
const path = `${CALLYSTA}/rls-test-${Date.now()}.pdf`
const { error: upErr } = await t.storage.from('resources').upload(path, new Blob(['%PDF-1.4\n%%EOF\n'], { type: 'application/pdf' }), { contentType: 'application/pdf' })
upErr ? fail('upload PDF to own folder', upErr.message) : pass('upload PDF to own folder')
const res = await expectAllowed('insert resources row linked to the lesson', () =>
  t.from('resources').insert({ title: 'RLS test', type: 'materi', subject: 'Matematika', file_path: path, lesson_id: lesson?.[0]?.id ?? null }).select('id'),
)
const exam = await expectAllowed('insert exam for own student', () =>
  t.from('exams').insert({ student_id: STUDENT_1, type: 'UH', subject: 'Matematika', date: '2026-11-30' }).select('id'),
)
if (exam) await expectAllowed('save exam score', () => t.from('exams').update({ score: 88 }).eq('id', exam[0].id).select('id'))

// clean up
if (res) await t.from('resources').delete().eq('id', res[0].id)
await t.storage.from('resources').remove([path])
if (lesson) await t.from('lessons').delete().eq('id', lesson[0].id)
if (exam) await t.from('exams').delete().eq('id', exam[0].id)
console.log('  (test rows and file removed)')
await t.auth.signOut()

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll RLS checks passed.')
process.exitCode = failed ? 1 : 0
