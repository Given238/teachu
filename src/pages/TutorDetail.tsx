import { Link, useParams } from 'react-router'
import { PagePlaceholder } from '../components/PagePlaceholder'
import { PublicLayout, SlimHeader } from '../layouts/PublicLayout'

export default function TutorDetail() {
  const { id } = useParams()
  return (
    <PublicLayout
      header={
        <SlimHeader>
          <Link to="/tutors" className="font-extrabold">
            ← Semua tutor
          </Link>
        </SlimHeader>
      }
      footer="slim"
      footerNote="Ada pertanyaan sebelum booking? Chat aja dulu."
    >
      <div className="mx-auto max-w-[1200px] px-8 pt-10 pb-16">
        <PagePlaceholder title="Booking tutor" subtitle={`Profil & jadwal tutor #${id} menyusul.`} />
      </div>
    </PublicLayout>
  )
}
