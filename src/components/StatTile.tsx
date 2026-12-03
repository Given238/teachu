import { useCountUp } from '../lib/useCountUp'

/** "75", "4,5 j", "3 mgg": a leading number (Indonesian decimal comma) followed by an optional unit. */
const NUMERIC = /^(\d+(?:,\d+)?)(.*)$/

function CountUpValue({ value }: { value: string }) {
  const m = value.match(NUMERIC)
  const target = m ? Number(m[1].replace(',', '.')) : 0
  const decimals = m?.[1].includes(',') ? m[1].split(',')[1].length : 0
  const shown = useCountUp(target)
  if (!m) return <>{value}</>
  return (
    <>
      {shown.toLocaleString('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {m[2]}
    </>
  )
}

export function StatTile({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-l-2 border-line px-[18px] py-1">
      {/* the animated number is hidden from screen readers, which get the final value */}
      <span className="font-heading text-[28px] font-bold">
        <span aria-hidden="true">
          <CountUpValue value={value} />
        </span>
        <span className="sr-only">{value}</span>
      </span>
      <span className="text-sm font-bold text-muted">{label}</span>
      {note && <span className="text-[13px] font-bold text-success">{note}</span>}
    </div>
  )
}
