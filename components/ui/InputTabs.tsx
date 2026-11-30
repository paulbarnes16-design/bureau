'use client'

import { motion } from 'framer-motion'

/**
 * Figma: Inputs / Basic–Advanced tabs (node 218:1000).
 * Labels centred, 11px above and below. Selected: Body Small Bold, black; other: Body Small, Subdued.
 * 2px track in 6% black along the bottom; the indicator under the selected tab is
 * amber → pink → amber (pink from 10% to 90%).
 */
export default function InputTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="relative flex py-[11px]" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 text-center outline-none transition-colors ${
            value === o.value ? 'text-body-small-bold !leading-[1.4] text-black' : 'text-body-small text-subdued hover:text-black'
          }`}
        >
          {o.label}
        </button>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-black/[0.06]" aria-hidden />
      <motion.div
        aria-hidden
        className="absolute bottom-0 h-[2px] rounded-full"
        style={{
          width: `${100 / options.length}%`,
          backgroundImage: 'linear-gradient(90deg, #FFA100 0%, #F13B68 10%, #F13B68 90%, #FFA100 100%)',
        }}
        animate={{ left: `${(index * 100) / options.length}%` }}
        transition={{ type: 'spring', damping: 30, stiffness: 400 }}
      />
    </div>
  )
}
