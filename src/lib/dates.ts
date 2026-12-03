// Date helpers. Lesson and exam dates are plain "YYYY-MM-DD" strings (no time zone);
// "today" and "now" are always taken in Asia/Jakarta.

export const TZ = 'Asia/Jakarta'

export const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
export const DAYS_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
/** Calendar header, Monday first. */
export const WEEKDAYS_MON_FIRST = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const ymdFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
const hmFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** Today's date in Jakarta, "YYYY-MM-DD". */
export const todayYmd = (now: Date = new Date()) => ymdFormat.format(now)

/** Current time in Jakarta, "HH:MM". */
export const nowHm = (now: Date = new Date()) => hmFormat.format(now)

/** Jakarta calendar date of a timestamp (e.g. created_at), "YYYY-MM-DD". */
export const ymdOf = (iso: string) => ymdFormat.format(new Date(iso))

// Work in UTC internally so adding days never trips over DST or the browser's zone.
const toUtc = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const fromUtc = (d: Date) => d.toISOString().slice(0, 10)

export const ymd = (y: number, month0: number, day: number) => fromUtc(new Date(Date.UTC(y, month0, day)))

export function parts(ymdStr: string) {
  const d = toUtc(ymdStr)
  return { year: d.getUTCFullYear(), month0: d.getUTCMonth(), day: d.getUTCDate(), dow: d.getUTCDay() }
}

export function addDays(ymdStr: string, n: number): string {
  const d = toUtc(ymdStr)
  d.setUTCDate(d.getUTCDate() + n)
  return fromUtc(d)
}

/** Whole days from a to b (b − a). */
export const daysBetween = (a: string, b: string) => Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 86_400_000)

/** Monday of the week containing this date. */
export function weekStart(ymdStr: string): string {
  const { dow } = parts(ymdStr)
  return addDays(ymdStr, -((dow + 6) % 7))
}

/** "Sab, 6 Des" */
export function fmtShort(ymdStr: string): string {
  const p = parts(ymdStr)
  return `${DAYS_SHORT[p.dow]}, ${p.day} ${MONTHS_SHORT[p.month0]}`
}

/** "Sabtu, 6 Des" */
export function fmtLong(ymdStr: string): string {
  const p = parts(ymdStr)
  return `${DAYS_LONG[p.dow]}, ${p.day} ${MONTHS_SHORT[p.month0]}`
}

/** "6 Des" */
export function fmtDayMonth(ymdStr: string): string {
  const p = parts(ymdStr)
  return `${p.day} ${MONTHS_SHORT[p.month0]}`
}

/** "November 2026" */
export function fmtMonthYear(ymdStr: string): string {
  const p = parts(ymdStr)
  return `${MONTHS_LONG[p.month0]} ${p.year}`
}

/** "16:00:00" → "16.00" */
export const fmtTime = (t: string | null | undefined) => (t ? t.slice(0, 5).replace(':', '.') : '')

/** "16.00–17.30", "16.00" or "" */
export function fmtTimeRange(start: string | null, end: string | null): string {
  if (!start) return ''
  return end ? `${fmtTime(start)}–${fmtTime(end)}` : fmtTime(start)
}

/** Days left → "H-5"; the day itself (or past) → "Hari H". */
export const countdown = (days: number) => (days <= 0 ? 'Hari H' : `H-${days}`)

/** Minutes between two "HH:MM[:SS]" times; null when either is missing or the range is backwards. */
export function minutesBetween(start: string | null, end: string | null): number | null {
  if (!start || !end) return null
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const diff = toMin(end) - toMin(start)
  return diff > 0 ? diff : null
}

/** "16:00" + 90 → "17:30" */
export function addMinutes(hm: string, minutes: number): string {
  const [h, m] = hm.split(':').map(Number)
  const total = Math.min(h * 60 + m + minutes, 23 * 60 + 59)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
