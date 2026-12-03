import { Link } from 'react-router'
import type { Subject } from '../lib/subjects'
import { Pill } from './Pill'

/** Big coloured subject tile from the landing page. Coming-soon subjects get a dashed grey card. */
export function SubjectCard({ subject, to = '/tutors', caption }: { subject: Subject; to?: string; caption?: string }) {
  const glyph = (
    <span
      aria-hidden="true"
      className="absolute -top-[18px] right-0 font-heading text-[100px] leading-none font-bold"
      style={{ color: subject.glyphColor }}
    >
      {subject.glyph}
    </span>
  )

  if (subject.comingSoon) {
    return (
      <div className="relative flex min-h-[130px] flex-col justify-end gap-1.5 overflow-hidden rounded-3xl border-[3px] border-dashed border-[#B9ADB3] bg-[#F6F1EC] p-[22px] text-muted">
        {glyph}
        <Pill bg="#FFFFFF" className="relative mb-auto self-start border-2 border-ink">
          Segera hadir
        </Pill>
        <strong className="relative font-heading text-[26px] text-muted-2">{subject.name}</strong>
        <span className="relative font-bold">
          {subject.upcomingTutor ? `Bareng ${subject.upcomingTutor} · lagi disiapin` : 'Lagi disiapin, sabar ya!'}
        </span>
        {subject.price != null && (
          <span className="relative font-bold text-ink">Rp {subject.price.toLocaleString('id-ID')} / sesi</span>
        )}
      </div>
    )
  }

  return (
    <Link
      to={to}
      className="relative flex min-h-[130px] flex-col justify-end overflow-hidden rounded-3xl p-[22px] text-ink no-underline hover:text-ink"
      style={{ background: subject.color }}
    >
      {glyph}
      <strong className="relative font-heading text-[26px]">{subject.name}</strong>
      {caption && <span className="relative font-bold">{caption}</span>}
    </Link>
  )
}
