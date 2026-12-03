import { Link } from 'react-router'
import type { Subject } from '../lib/subjects'

/** Big coloured subject tile from the landing page. */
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
