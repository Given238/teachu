// Contact details shown in the footer, booking buttons and WhatsApp links.
// >>> PLACEHOLDERS: check these before presenting. Change them here only; every page reads from this file.
export const WHATSAPP_NUMBER = '6289518118529' // >>> PLACEHOLDER: team WhatsApp, international format for wa.me, no "+" or spaces
export const WHATSAPP_DISPLAY = '0895-1811-8529' // >>> PLACEHOLDER: same number, as shown on screen
export const INSTAGRAM_HANDLE = 'teach.uu' // >>> PLACEHOLDER: without "@"
export const TIKTOK_HANDLE = 'GANTI_TIKTOK' // >>> PLACEHOLDER: without "@"; the TikTok button stays hidden until this is changed
export const GROUP_NAME = 'KELOMPOK 4'

/** Turns "0895…", "+62 895…" or "62895…" into wa.me format (62895…). */
export function normalizeWhatsapp(raw: string | null | undefined): string {
  const digits = (raw ?? '').replace(/\D/g, '')
  if (!digits) return WHATSAPP_NUMBER
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

export const whatsappUrl = (text?: string, number: string = WHATSAPP_NUMBER) =>
  `https://wa.me/${normalizeWhatsapp(number)}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const instagramUrl = `https://instagram.com/${INSTAGRAM_HANDLE}`
export const hasTiktok = !TIKTOK_HANDLE.startsWith('GANTI')
export const tiktokUrl = `https://www.tiktok.com/@${TIKTOK_HANDLE}`
