// Contact details shown in the footer and booking buttons.
// PLACEHOLDERS: replace with the real accounts before launch.
export const WHATSAPP_NUMBER = '6281234567890' // international format, no "+" or spaces
export const INSTAGRAM_HANDLE = 'teachu.id' // without "@"
export const TIKTOK_HANDLE = 'teachu.id' // without "@"
export const GROUP_NAME = '[NAMA KELOMPOK]'

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const instagramUrl = `https://instagram.com/${INSTAGRAM_HANDLE}`
export const tiktokUrl = `https://tiktok.com/@${TIKTOK_HANDLE}`
