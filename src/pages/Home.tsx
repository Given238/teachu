import { PagePlaceholder } from '../components/PagePlaceholder'
import { PublicLayout } from '../layouts/PublicLayout'

export default function Home() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-[1200px] px-8 pt-10 pb-[72px]">
        <PagePlaceholder title="Belajar bareng tutor seumuranmu." subtitle="Landing page lengkap menyusul." />
      </div>
    </PublicLayout>
  )
}
