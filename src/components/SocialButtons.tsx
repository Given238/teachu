import { hasTiktok, instagramUrl, tiktokUrl, whatsappUrl } from '../lib/config'

const cls =
  'flex items-center gap-2 rounded-[14px] border-2 border-ink px-4 py-3 font-extrabold text-ink no-underline ' +
  'shadow-[0_3px_0_var(--color-ink)] hover:text-ink active:translate-y-0.5 active:shadow-[0_1px_0_var(--color-ink)]'

const icon = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function SocialButtons() {
  return (
    <div className="flex flex-wrap gap-2.5">
      <a href={whatsappUrl()} className={`${cls} bg-brand-green`} target="_blank" rel="noreferrer">
        <svg {...icon}>
          <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
        </svg>
        WhatsApp
      </a>
      <a href={instagramUrl} className={`${cls} bg-brand-pink`} target="_blank" rel="noreferrer">
        <svg {...icon}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" />
        </svg>
        Instagram
      </a>
      {hasTiktok && (
        <a href={tiktokUrl} className={`${cls} bg-brand-blue`} target="_blank" rel="noreferrer">
          <svg {...icon}>
            <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" />
            <path d="M14 3c.5 2.6 2.4 4.4 5 4.6" />
          </svg>
          TikTok
        </a>
      )}
    </div>
  )
}
