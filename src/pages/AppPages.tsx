import { PagePlaceholder } from '../components/PagePlaceholder'
import { usePageMeta } from '../lib/usePageMeta'

export function Dashboard() {
  usePageMeta('Dashboard')
  return <PagePlaceholder title="Halo!" subtitle="Dashboard progres belajarmu menyusul." />
}
export function Lessons() {
  usePageMeta('Riwayat sesi')
  return <PagePlaceholder title="Riwayat sesi" subtitle="Pilih sesi untuk membuka ringkasan dan materinya lagi." />
}
export function Calendar() {
  usePageMeta('Kalender')
  return <PagePlaceholder title="Kalender" subtitle="Jadwal les dan ujianmu bulan ini." />
}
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
