// Contact details shown in the footer and booking buttons.
// WHATSAPP_NUMBER is still a PLACEHOLDER: replace with the real number before launch.
export const WHATSAPP_NUMBER = '6281234567890' // international format, no "+" or spaces
export const INSTAGRAM_HANDLE = 'teach.uu' // without "@"
export const GROUP_NAME = 'KELOMPOK 4'

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const instagramUrl = `https://instagram.com/${INSTAGRAM_HANDLE}`
