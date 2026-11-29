import CopyButton from './CopyButton'

/** A labelled result figure, matching the compound interest results card. */
export default function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="space-y-2 min-w-0">
        <p className="text-[12px] leading-[1.3] font-mono text-black">{label}</p>
        <p className="font-condensed text-[41px] text-black leading-none">{value}</p>
      </div>
      <CopyButton value={value} />
    </div>
  )
}
