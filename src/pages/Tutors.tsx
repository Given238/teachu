import { ButtonLink } from '../components/Button'
import { PagePlaceholder } from '../components/PagePlaceholder'
import { PublicLayout, SlimHeader } from '../layouts/PublicLayout'

export default function Tutors() {
  return (
    <PublicLayout
      header={
        <SlimHeader>
          <ButtonLink to="/login">Masuk</ButtonLink>
        </SlimHeader>
      }
      footer="slim"
      footerNote="Belum nemu tutor yang cocok? Chat kami, nanti dicarikan."
    >
      <div className="mx-auto max-w-[1200px] px-8 pt-11 pb-16">
        <PagePlaceholder
          title="Tutor seumuranmu"
          subtitle="Semua tutor adalah pelajar yang sudah lulus materinya dengan nilai bagus."
        />
      </div>
    </PublicLayout>
  )
}
