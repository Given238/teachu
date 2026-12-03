import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { SelectField, TextField } from '../../components/Field'
import { cn } from '../../lib/cn'
import { fmtDayMonth } from '../../lib/dates'
import { downloadResource, fetchResources, openResource, type ResourceRow } from '../../lib/learning'
import { getSubject, SUBJECTS } from '../../lib/subjects'
import type { Resource } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import { ErrorPanel, PageHeader } from './ui'

const TABS: { type: Resource['type']; label: string }[] = [
  { type: 'materi', label: 'Materi PDF' },
  { type: 'past_paper', label: 'Past paper' },
  { type: 'latihan', label: 'Latihan soal' },
]
const TYPE_NOTE: Record<Resource['type'], string> = {
  materi: 'Materi',
  past_paper: 'Past paper',
  latihan: 'Latihan soal',
}
const TILTS = ['-1deg', '0.6deg', '0deg', '-0.5deg', '1deg', '0deg']
const ALL = 'Semua'

/** 1258291 → "1,2 MB", 419430 → "410 KB" */
function fmtSize(bytes: number | null): string {
  if (bytes == null) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function Resources() {
  usePageMeta('Bank materi & soal', 'Semua PDF materi, past paper, dan latihan soal di satu tempat. Cari per mapel dan kelas.')
  const { data, loading, error, reload } = useAsync(fetchResources, [])
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')

  const tabParam = params.get('type')
  const tab: Resource['type'] = TABS.some((t) => t.type === tabParam) ? (tabParam as Resource['type']) : 'materi'
  const subject = params.get('subject') ?? ALL
  const grade = params.get('grade') ?? ALL

  function setParam(key: string, value: string, fallback: string) {
    const p = new URLSearchParams(params)
    if (value === fallback) p.delete(key)
    else p.set(key, value)
    setParams(p, { replace: true })
  }

  const all = data ?? []
  const grades = [...new Set(all.map((r) => r.grade).filter((g): g is string => !!g))].sort((a, b) => Number(a) - Number(b))
  // subject list: the known subjects first, then anything else tutors have uploaded
  const subjects = [
    ...SUBJECTS.map((s) => s.name),
    ...[...new Set(all.map((r) => r.subject))].filter((s) => !getSubject(s)).sort(),
  ]

  const q = query.trim().toLowerCase()
  const filtered = all.filter(
    (r) =>
      (subject === ALL || r.subject === subject) &&
      (grade === ALL || r.grade === grade) &&
      (!q || r.title.toLowerCase().includes(q)),
  )
  const items = filtered.filter((r) => r.type === tab)
  const count = (t: Resource['type']) => filtered.filter((r) => r.type === t).length
  const hasFilters = subject !== ALL || grade !== ALL || q !== ''

  return (
    <>
      <PageHeader title="Bank materi & soal" subtitle="Semua PDF materi, past paper, dan latihan soal di satu tempat." />

      <div role="tablist" aria-label="Jenis file" className="flex flex-wrap gap-2.5">
        {TABS.map((t) => {
          const active = t.type === tab
          return (
            <button
              key={t.type}
              type="button"
              role="tab"
              id={`tab-${t.type}`}
              aria-selected={active}
              aria-controls="bank-panel"
              onClick={() => setParam('type', t.type, 'materi')}
              className={cn(
                'min-h-11 cursor-pointer rounded-full border-2 border-ink px-[22px] font-bold',
                active ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-cream',
              )}
            >
              {t.label} ({loading ? '…' : count(t.type)})
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <TextField
          label="Cari"
          type="search"
          className="flex-[3_1_260px]"
          placeholder="Cari judul…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SelectField
          label="Mapel"
          className="flex-[1_1_160px]"
          value={subject}
          onChange={(e) => setParam('subject', e.target.value, ALL)}
        >
          <option value={ALL}>Semua mapel</option>
          {subjects.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </SelectField>
        <SelectField label="Kelas" className="flex-[1_1_140px]" value={grade} onChange={(e) => setParam('grade', e.target.value, ALL)}>
          <option value={ALL}>Semua kelas</option>
          {grades.map((g) => (
            <option key={g} value={g}>
              Kelas {g}
            </option>
          ))}
        </SelectField>
      </div>

      {error && <ErrorPanel onRetry={reload} />}

      <div id="bank-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {loading && (
          <div aria-hidden="true" className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[210px] animate-pulse rounded-[26px] bg-line" />
            ))}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <EmptyState
            title="Belum ada file di sini"
            body={
              hasFilters
                ? 'Coba ganti kata kunci, mapel, atau kelasnya.'
                : 'Tutor belum unggah file buat bagian ini. Cek lagi nanti, ya!'
            }
            mood="think"
          >
            {hasFilters && (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('')
                  const p = new URLSearchParams(params)
                  p.delete('subject')
                  p.delete('grade')
                  setParams(p, { replace: true })
                }}
              >
                Hapus filter
              </Button>
            )}
          </EmptyState>
        )}

        {!loading && !error && items.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4 p-0">
            {items.map((r, i) => (
              <ResourceCard key={r.id} resource={r} tilt={TILTS[i % TILTS.length]} />
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function ResourceCard({ resource: r, tilt }: { resource: ResourceRow; tilt: string }) {
  const [busy, setBusy] = useState<'open' | 'download' | null>(null)
  const [failed, setFailed] = useState(false)

  async function run(kind: 'open' | 'download') {
    setBusy(kind)
    setFailed(false)
    try {
      if (kind === 'open') await openResource(r.file_path)
      else await downloadResource(r.file_path, r.title)
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  const source = r.lesson ? `Dari sesi ${fmtDayMonth(r.lesson.date)}` : TYPE_NOTE[r.type]
  const meta = [r.subject, r.grade && `Kelas ${r.grade}`, source].filter(Boolean).join(' · ')

  return (
    <li
      className="relative flex flex-col gap-2.5 overflow-hidden rounded-[26px] p-5 text-ink"
      style={{ background: getSubject(r.subject)?.color ?? '#BE6FE0', rotate: tilt }}
    >
      <span aria-hidden="true" className="absolute -top-6 -right-6 size-[110px] rounded-full bg-white/25" />
      <div className="relative flex items-center justify-between">
        <span className="rounded-md bg-white px-2 py-1 text-xs font-bold">PDF</span>
        <span className="text-xs font-bold">{fmtSize(r.size_bytes)}</span>
      </div>
      <strong className="relative text-base leading-snug">{r.title}</strong>
      <span className="relative text-[13px] font-bold">{meta}</span>
      <div className="relative mt-auto flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => run('open')}
          disabled={busy !== null}
          aria-label={`Buka ${r.title}`}
          className="min-h-11 flex-1 cursor-pointer rounded-full border-0 bg-ink px-3 text-sm font-extrabold text-white hover:bg-black disabled:opacity-60"
        >
          {busy === 'open' ? 'Membuka…' : 'Buka'}
        </button>
        <button
          type="button"
          onClick={() => run('download')}
          disabled={busy !== null}
          aria-label={`Unduh ${r.title}`}
          className="min-h-11 flex-1 cursor-pointer rounded-full border-0 bg-white px-3 text-sm font-extrabold text-ink hover:bg-cream disabled:opacity-60"
        >
          {busy === 'download' ? 'Menyiapkan…' : 'Unduh'}
        </button>
      </div>
      {failed && (
        <p role="alert" className="relative m-0 rounded-xl bg-white px-3 py-2 text-[13px] font-bold">
          Filenya belum bisa dibuka. Coba lagi sebentar, ya.
        </p>
      )}
    </li>
  )
}
