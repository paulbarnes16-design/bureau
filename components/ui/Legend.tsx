/** Figma: Legend / LegendTag. 10px square swatch and label in Monument Normal 11, 24px between tags. */
export default function Legend({ items, className = '' }: { items: { label: string; color: string }[]; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-1.5 pb-2.5 ${className}`}>
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-1">
          <span className="size-2.5 rounded-[1px] flex-shrink-0" style={{ background: it.color }} />
          <span className="font-ui text-[11px] text-black">{it.label}</span>
        </div>
      ))}
    </div>
  )
}
