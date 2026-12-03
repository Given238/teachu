import { subjectTint } from '../lib/subjects'
import { gradesLabel, modesLabel, priceShort, tutorName, type PublicTutor } from '../lib/tutors'
import { GumroadCard } from './Card'
import { PriceTag } from './PriceTag'
import { SubjectTag } from './SubjectTag'

/** Photo if the tutor has one, otherwise a tinted block with their initial. */
export function TutorPhoto({ tutor, height, className = '' }: { tutor: PublicTutor; height: number; className?: string }) {
  const name = tutorName(tutor)
  const bg = subjectTint(tutor.subjects[0] ?? '')
  return (
    <div
      className={`flex items-center justify-center overflow-hidden border-b-2 border-ink ${className}`}
      style={{ height, background: bg }}
    >
      {tutor.photo_url ? (
        <img src={tutor.photo_url} alt={`Foto ${name}`} className="size-full object-cover" loading="lazy" />
      ) : (
        <span aria-hidden="true" className="font-heading font-bold text-ink/80" style={{ fontSize: height * 0.42 }}>
          {name.charAt(0)}
        </span>
      )}
    </div>
  )
}

export function TutorCard({ tutor, cta = 'Lihat jadwal', compact = false }: { tutor: PublicTutor; cta?: string; compact?: boolean }) {
  return (
    <GumroadCard to={`/tutors/${tutor.id}`}>
      <TutorPhoto tutor={tutor} height={compact ? 180 : 200} />
      <div className="flex flex-1 flex-col gap-2 px-[18px] py-4">
        <strong className="font-heading text-[21px] font-semibold">{tutorName(tutor)}</strong>
        <span className="text-muted-2">
          {gradesLabel(tutor.grades)} · {modesLabel(tutor.modes)}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {tutor.subjects.map((s) => (
            <SubjectTag key={s} name={s} />
          ))}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink px-[18px] py-3">
        <PriceTag>{priceShort(tutor.price_from)}</PriceTag>
        <span className="font-extrabold text-link underline">{cta}</span>
      </div>
    </GumroadCard>
  )
}

export function TutorCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col rounded-[6px] border-2 border-line bg-white">
      <div className="h-[200px] bg-cream-deep" />
      <div className="flex flex-col gap-3 px-[18px] py-4">
        <div className="h-6 w-2/3 rounded-full bg-cream-deep" />
        <div className="h-4 w-1/2 rounded-full bg-cream-deep" />
        <div className="h-5 w-24 rounded-full bg-cream-deep" />
      </div>
      <div className="flex justify-between border-t-2 border-line px-[18px] py-3">
        <div className="h-7 w-24 bg-cream-deep" />
        <div className="h-5 w-20 rounded-full bg-cream-deep" />
      </div>
    </div>
  )
}
