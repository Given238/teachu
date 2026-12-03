import { Mascot } from './Mascot'

/** Temporary body for pages that are built in a later phase. */
export function PagePlaceholder({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="m-0 font-heading text-[28px] font-semibold">{title}</h1>
        {subtitle && <p className="mt-1.5 mb-0 text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-5 rounded-[22px] border-[3px] border-dashed border-[#E4A9CB] bg-white p-6">
        <Mascot size={84} mood="wiggle" alt="" />
        <div className="flex flex-col gap-1">
          <strong className="font-heading text-xl">Halaman ini lagi dibangun</strong>
          <span className="text-muted-2">Santai dulu ya, sebentar lagi siap. Gas!</span>
        </div>
      </div>
    </div>
  )
}
