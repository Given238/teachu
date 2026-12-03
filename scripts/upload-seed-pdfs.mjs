// Uploads supabase/seed-files/demo/*.pdf to the private "resources" bucket (path demo/<file>)
// and sets resources.size_bytes to the real file size.
//
// Each file is uploaded by the tutor who owns its resources row (uploaded_by in seed.sql),
// because storage policies only let the uploader replace or delete a file later.
//
// Run (PowerShell):  $env:SEED_PASSWORD = '<demo password from seed.sql>'; node scripts/upload-seed-pdfs.mjs
// Run (bash):        SEED_PASSWORD='<demo password>' node scripts/upload-seed-pdfs.mjs
// Reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env.local (or the environment).
// Generate the PDFs first with: node scripts/make-seed-pdfs.mjs

import { createClient } from '@supabase/supabase-js'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'supabase', 'seed-files', 'demo')

const FILES_BY_TUTOR = {
  'callysta@teachu.test': ['ringkasan-fungsi-kuadrat.pdf', 'persamaan-kuadrat.pdf', 'pts-matematika-2025.pdf', 'latihan-fungsi-kuadrat.pdf'],
  'clement@teachu.test': ['sistem-pencernaan.pdf', 'pas-biologi-2025.pdf'],
  'given@teachu.test': ['cheat-sheet-python.pdf', 'latihan-if-else.pdf'],
}

function loadEnv() {
  const env = { ...process.env }
  const file = join(root, '.env.local')
  if (existsSync(file)) {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
  }
  return env
}

const env = loadEnv()
const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
const password = env.SEED_PASSWORD
if (!url || !key) throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY not found (.env.local)')
if (!password) throw new Error('Set SEED_PASSWORD to the demo password used in seed.sql')

let failures = 0
for (const [email, files] of Object.entries(FILES_BY_TUTOR)) {
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { error: loginError } = await supabase.auth.signInWithPassword({ email, password })
  if (loginError) {
    console.error(`✗ ${email}: login failed (${loginError.message})`)
    failures += files.length
    continue
  }
  for (const file of files) {
    const path = `demo/${file}`
    const bytes = readFileSync(join(dir, file))
    const { error } = await supabase.storage.from('resources').upload(path, bytes, { contentType: 'application/pdf', upsert: true })
    if (error) {
      console.error(`✗ ${path}: ${error.message}`)
      failures++
      continue
    }
    const { error: rowError } = await supabase.from('resources').update({ size_bytes: bytes.length }).eq('file_path', path)
    console.log(`✓ ${path} (${bytes.length} bytes)${rowError ? `, size not saved: ${rowError.message}` : ''}`)
  }
  await supabase.auth.signOut()
}
process.exitCode = failures ? 1 : 0
