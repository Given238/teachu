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
}

export const SUBJECTS: Subject[] = [
  { name: 'Biologi', short: 'BIO', color: '#6BD81E', tint: '#D3F5B8', glyph: 'DNA', glyphColor: '#A6EE6E' },
  { name: 'Matematika', short: 'MTK', color: '#EF4B4B', tint: '#FFC9C9', glyph: '÷', glyphColor: '#FF8A8A' },
  { name: 'Programming', short: 'PRG', color: '#52BBEA', tint: '#C4E9FA', glyph: '</>', glyphColor: '#8ED6F5' },
  { name: 'Fisika', short: 'FIS', color: '#BE6FE0', tint: '#E9D3F5', glyph: 'F=ma', glyphColor: '#D9A6EF' },
  { name: 'Art', short: 'ART', color: '#EDD33A', tint: '#FBEFB0', glyph: '✎', glyphColor: '#F7E57A' },
  { name: 'Art – Crocheting', short: 'CRO', color: '#EC64B8', tint: '#FFE4F2', glyph: '∞', glyphColor: '#F7A3D6' },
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

