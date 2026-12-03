import { EXAM_TINT, subjectTint } from '../lib/subjects'
import { Pill } from './Pill'

/** Light-tinted tag; colour comes from the subject name. Use exam for UH/PTS/PAS tags. */
export function SubjectTag({ name, size = 'sm', exam = false }: { name: string; size?: 'sm' | 'md'; exam?: boolean }) {
  return (
    <Pill bg={exam ? EXAM_TINT : subjectTint(name)} size={size}>
      {name}
    </Pill>
  )
}
