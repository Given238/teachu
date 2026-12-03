export function StatTile({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-l-2 border-line px-[18px] py-1">
      <span className="font-heading text-[28px] font-bold">{value}</span>
      <span className="text-sm font-bold text-muted">{label}</span>
      {note && <span className="text-[13px] font-bold text-success">{note}</span>}
    </div>
  )
}
