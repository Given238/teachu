import { PagePlaceholder } from '../components/PagePlaceholder'
import { usePageMeta } from '../lib/usePageMeta'

export function TutorPanel() {
  usePageMeta('Panel tutor')
  return (
    <PagePlaceholder
      title="Panel tutor"
      subtitle="Catat sesi, input nilai, dan unggah file. Semua langsung muncul di dashboard siswa."
    />
  )
}
