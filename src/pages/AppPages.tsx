import { PagePlaceholder } from '../components/PagePlaceholder'

export function Dashboard() {
  return <PagePlaceholder title="Halo!" subtitle="Dashboard progres belajarmu menyusul." />
}
export function Lessons() {
  return <PagePlaceholder title="Riwayat sesi" subtitle="Pilih sesi untuk membuka ringkasan dan materinya lagi." />
}
export function Calendar() {
  return <PagePlaceholder title="Kalender" subtitle="Jadwal les dan ujianmu bulan ini." />
}
export function Resources() {
  return <PagePlaceholder title="Bank materi & soal" subtitle="Semua PDF materi, past paper, dan latihan soal di satu tempat." />
}
export function TutorPanel() {
  return (
    <PagePlaceholder
      title="Panel tutor"
      subtitle="Catat sesi, input nilai, dan unggah file. Semua langsung muncul di dashboard siswa."
    />
  )
}
