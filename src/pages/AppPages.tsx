import { PagePlaceholder } from '../components/PagePlaceholder'
import { usePageMeta } from '../lib/usePageMeta'

export function Resources() {
  usePageMeta('Bank materi & soal')
  return <PagePlaceholder title="Bank materi & soal" subtitle="Semua PDF materi, past paper, dan latihan soal di satu tempat." />
}
export function TutorPanel() {
  usePageMeta('Panel tutor')
  return (
    <PagePlaceholder
      title="Panel tutor"
      subtitle="Catat sesi, input nilai, dan unggah file. Semua langsung muncul di dashboard siswa."
    />
  )
}
