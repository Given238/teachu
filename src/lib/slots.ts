// Hardcoded weekly availability until tutors can set their own schedule.
// Each entry: day of week (0 = Minggu … 6 = Sabtu) and start time.
const WEEKLY: { dow: number; time: string }[] = [
  { dow: 1, time: '16.00' },
  { dow: 2, time: '16.00' },
  { dow: 4, time: '19.00' },
  { dow: 6, time: '10.00' },
  { dow: 6, time: '13.00' },
  { dow: 6, time: '15.00' },
]

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

export type Slot = { key: string; day: string; time: string }

/** The next `count` slots, starting tomorrow. */
export function nextSlots(count = 6, from: Date = new Date()): Slot[] {
  const out: Slot[] = []
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1)
  for (let i = 0; i < 28 && out.length < count; i++, d.setDate(d.getDate() + 1)) {
    for (const w of WEEKLY.filter((x) => x.dow === d.getDay())) {
      if (out.length < count) {
        out.push({
          key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}-${w.time}`,
          day: `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`,
          time: w.time,
        })
      }
    }
  }
  return out
}
