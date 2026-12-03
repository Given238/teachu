export type Subject = {
  name: string
  short: string
  /** Strong logo colour (subject cards, file cards). */
  color: string
  /** Light tint (tags, photo placeholders). */
  tint: string
  /** Big decorative glyph on the subject card. */
  glyph: string
  glyphColor: string
  comingSoon?: boolean
  /** Tutor lined up for a coming-soon subject (their profile isn't public yet). */
  upcomingTutor?: string
  /** Planned price per session for a coming-soon subject (rupiah). */
  price?: number
}

export const SUBJECTS: Subject[] = [
  { name: 'Biologi', short: 'BIO', color: '#6BD81E', tint: '#D3F5B8', glyph: 'DNA', glyphColor: '#A6EE6E' },
  { name: 'Matematika', short: 'MTK', color: '#EF4B4B', tint: '#FFC9C9', glyph: '÷', glyphColor: '#FF8A8A' },
  { name: 'Programming', short: 'PRG', color: '#52BBEA', tint: '#C4E9FA', glyph: '</>', glyphColor: '#8ED6F5' },
  { name: 'Fisika', short: 'FIS', color: '#E9E2DC', tint: '#EFE8E2', glyph: 'F', glyphColor: '#DDD3CB', comingSoon: true, upcomingTutor: 'Elizabeth', price: 44999 },
  { name: 'Art', short: 'ART', color: '#E9E2DC', tint: '#EFE8E2', glyph: '✎', glyphColor: '#DDD3CB', comingSoon: true, upcomingTutor: 'Charlene', price: 34999 },
  { name: 'Art – Crocheting', short: 'CRO', color: '#E9E2DC', tint: '#EFE8E2', glyph: '∞', glyphColor: '#DDD3CB', comingSoon: true, upcomingTutor: 'Daniela', price: 59999 },
]

export const EXAM_TINT = '#FDF1A8'
const FALLBACK_TINT = '#E9D3F5' // purple accent for anything unknown

export function getSubject(name: string): Subject | undefined {
  const key = name.trim().toLowerCase()
  return SUBJECTS.find((s) => s.name.toLowerCase() === key || s.short.toLowerCase() === key)
}

export function subjectTint(name: string): string {
  return getSubject(name)?.tint ?? FALLBACK_TINT
}

export const ACTIVE_SUBJECTS = SUBJECTS.filter((s) => !s.comingSoon)
export const COMING_SOON_SUBJECTS = SUBJECTS.filter((s) => s.comingSoon)
