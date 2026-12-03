import { ButtonLink } from '../components/Button'
import { Mascot } from '../components/Mascot'
import { usePageMeta } from '../lib/usePageMeta'
import { PublicLayout } from '../layouts/PublicLayout'

export default function NotFound() {
  usePageMeta('Halaman tidak ditemukan')
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-5 px-8 py-16 text-center">
        <Mascot size={140} mood="shake" alt="Maskot teach'u kebingungan" />
        <h1 className="m-0 font-heading text-4xl font-bold">Waduh, halamannya nggak ketemu</h1>
        <p className="m-0 text-muted">Mungkin link-nya salah ketik. Balik ke beranda aja, yuk.</p>
        <ButtonLink to="/">Ke beranda</ButtonLink>
      </div>
    </PublicLayout>
  )
}
