import { useEffect } from 'react'

const SITE = "teach'u"
const DEFAULT_DESC = "Bimbel tutor sebaya. Belajar bareng tutor seumuranmu: Biologi, Matematika, Fisika, Programming, dan Art, online atau onsite."

/** Sets <title> and <meta name="description"> for the current page. */
export function usePageMeta(title: string | null, description: string = DEFAULT_DESC) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} · Bimbel oleh pelajar, untuk pelajar`
    let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.name = 'description'
      document.head.appendChild(tag)
    }
    tag.content = description
  }, [title, description])
}
