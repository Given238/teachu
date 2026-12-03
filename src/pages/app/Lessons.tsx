import { useRef, useState, type Ref } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../auth/context'
import { ButtonLink } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Chip } from '../../components/Pill'
import { SubjectTag } from '../../components/SubjectTag'
import { cn } from '../../lib/cn'
import { fmtShort } from '../../lib/dates'
import { doneLessons, fetchLessonResources, fetchLessons, signedResourceUrl, type LessonRow } from '../../lib/learning'
import type { Resource } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import { ErrorPanel, PageHeader } from './ui'

export default function Lessons() {
  usePageMeta('Riwayat sesi', 'Semua sesi les yang sudah selesai, lengkap dengan ringkasan materi, catatan tutor, dan file-nya.')
  const { user, role } = useAuth()
  const uid = user?.id
  // students see their own lessons; tutors (via RLS) see their students' lessons
  const { data, loading, error, reload } = useAsync(
    () => (uid ? fetchLessons(role === 'tutor' ? undefined : uid) : Promise.resolve([] as LessonRow[])),
    [uid, role],
  )
  const [params, setParams] = useSearchParams()
  const subject = params.get('subject') ?? 'Semua'
  const detailRef = useRef<HTMLElement>(null)

  const done = doneLessons(data ?? [])
  const subjects = [...new Set(done.map((l) => l.subject))].sort((a, b) => a.localeCompare(b, 'id'))
  const list = subject === 'Semua' ? done : done.filter((l) => l.subject === subject)
  const current = list.find((l) => l.id === params.get('id')) ?? list[0] ?? null

  function update(next: { subject?: string; id?: string | null }) {
    const p = new URLSearchParams(params)
    if (next.subject !== undefined) {
      if (next.subject === 'Semua') p.delete('subject')
      else p.set('subject', next.subject)
      p.delete('id')
    }
    if (next.id !== undefined) {
      if (next.id) p.set('id', next.id)
      else p.delete('id')
    }
    setParams(p, { replace: true })
  }

  function pick(id: string) {
    update({ id })
    // on narrow screens the detail sits below the list: bring it into view
    if (window.matchMedia('(max-width: 820px)').matches) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  return (
    <>
      <PageHeader title="Riwayat sesi" subtitle="Pilih sesi untuk membuka ringkasan dan materinya lagi." />

      {subjects.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter mapel">
          {['Semua', ...subjects].map((s) => (
            <Chip key={s} tone="dark" selected={s === subject} onClick={() => update({ subject: s })}>
              {s}
            </Chip>
          ))}
        </div>
      )}

      {error && <ErrorPanel onRetry={reload} />}

      {loading && (
        <div aria-hidden="true" className="flex flex-wrap items-start gap-5">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[74px] animate-pulse rounded-[14px] border-2 border-line bg-white" />
            ))}
          </div>
          <div className="h-[420px] min-w-0 flex-[2_1_420px] animate-pulse rounded-[18px] border border-line bg-white" />
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <EmptyState
          title={done.length ? `Belum ada sesi ${subject} nih` : 'Belum ada sesi nih. Yuk booking dulu!'}
          body="Setelah sesi selesai, ringkasan materi dan catatan tutormu bakal tersimpan di sini."
        >
          <ButtonLink to="/tutors">Cari tutor</ButtonLink>
        </EmptyState>
      )}

      {!loading && !error && current && (
        <div className="flex flex-wrap items-start gap-5">
          <ul className="m-0 flex min-w-0 flex-[1_1_320px] list-none flex-col gap-2.5 p-0" aria-label="Daftar sesi">
            {list.map((l) => {
              const active = l.id === current.id
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => pick(l.id)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'flex w-full cursor-pointer flex-col gap-1.5 rounded-[14px] border-2 px-4 py-3.5 text-left text-ink',
                      active ? 'border-ink bg-white' : 'border-line bg-white/70 hover:border-line-strong hover:bg-white',
                    )}
                  >
                    <span className="flex justify-between gap-2 text-[13px] text-muted">
                      <span>
                        {fmtShort(l.date)} · {l.subject}
                        {role === 'tutor' && l.student && ` · ${l.student.full_name}`}
                      </span>
                      <strong className="text-ink">{l.quiz_score ?? '–'}</strong>
                    </span>
                    <span className="font-bold">{l.topic || l.subject}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <LessonDetail ref={detailRef} lesson={current} showStudent={role === 'tutor'} />
        </div>
      )}
    </>
  )
}

function LessonDetail({ lesson, showStudent, ref }: { lesson: LessonRow; showStudent: boolean; ref: Ref<HTMLElement> }) {
  const meta = [
    fmtShort(lesson.date),
    lesson.mode,
    lesson.tutor && `Tutor ${lesson.tutor.full_name}`,
    showStudent && lesson.student && `Siswa ${lesson.student.full_name}`,
    lesson.quiz_score != null && `Nilai kuis ${lesson.quiz_score}`,
  ].filter(Boolean)

  return (
    <article
      ref={ref}
      className="flex min-w-0 flex-[2_1_420px] scroll-mt-4 flex-col gap-5 rounded-[18px] border border-line bg-white p-5 sm:p-7"
      aria-labelledby="sesi-h"
    >
      <div className="flex flex-col gap-2">
        <span className="self-start">
          <SubjectTag name={lesson.subject} />
        </span>
        <h2 id="sesi-h" className="m-0 font-heading text-[26px] font-semibold">
          {lesson.topic || lesson.subject}
        </h2>
        <span className="text-sm text-muted">{meta.join(' · ')}</span>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 font-heading text-base font-semibold">Ringkasan materi</h3>
        {lesson.summary.length ? (
          <ul className="m-0 flex flex-col gap-1.5 pl-5 leading-relaxed text-muted-2">
            {lesson.summary.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-muted">Tutor belum nulis ringkasan buat sesi ini.</p>
        )}
      </section>

      <section className="flex flex-col gap-1.5 rounded-2xl bg-cream p-4">
        <h3 className="m-0 font-heading text-base font-semibold">Catatan tutor</h3>
        <p className="m-0 leading-relaxed text-muted-2">{lesson.tutor_note || 'Belum ada catatan.'}</p>
      </section>

      {/* keyed so the file list resets when another lesson is picked */}
      <LessonFiles key={lesson.id} lessonId={lesson.id} />

      <div className="flex flex-wrap gap-2.5 border-t border-cream-deep pt-4">
        <ButtonLink to={`/app/resources?subject=${encodeURIComponent(lesson.subject)}`}>Pelajari lagi</ButtonLink>
        {lesson.homework && (
          <div className="flex min-h-11 items-center rounded-2xl border-2 border-line-strong px-[18px] py-2.5 font-bold">
            PR: {lesson.homework}
          </div>
        )}
      </div>
    </article>
  )
}

function LessonFiles({ lessonId }: { lessonId: string }) {
  const { data, loading, error } = useAsync(() => fetchLessonResources(lessonId), [lessonId])
  const [opening, setOpening] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  async function open(r: Resource) {
    // open the tab synchronously so pop-up blockers allow it, then point it at the signed URL
    const tab = window.open('', '_blank')
    setOpening(r.id)
    setFailed(null)
    try {
      const url = await signedResourceUrl(r.file_path)
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else {
        window.location.assign(url)
      }
    } catch {
      tab?.close()
      setFailed(r.id)
    } finally {
      setOpening(null)
    }
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="m-0 font-heading text-base font-semibold">File sesi</h3>
      {loading && <div aria-hidden="true" className="h-11 w-60 animate-pulse rounded-[14px] bg-cream" />}
      {error && <p className="m-0 text-muted">File gagal dimuat. Coba buka ulang sesi ini.</p>}
      {!loading && !error && (data ?? []).length === 0 && <p className="m-0 text-muted">Belum ada file buat sesi ini.</p>}
      {(data ?? []).length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {(data ?? []).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => open(r)}
              disabled={opening === r.id}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[14px] border border-line-strong bg-white px-3.5 py-2.5 text-left text-sm text-ink hover:border-ink disabled:opacity-60"
            >
              <strong className="text-[#B91C1C]">PDF</strong>
              {opening === r.id ? 'Membuka…' : r.title}
            </button>
          ))}
        </div>
      )}
      {failed && (
        <p role="alert" className="m-0 text-sm text-[#B91C1C]">
          Filenya belum bisa dibuka. Mungkin belum diunggah tutor, coba lagi nanti ya.
        </p>
      )}
    </section>
  )
}
