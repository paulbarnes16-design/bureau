'use client'

import { motion } from 'framer-motion'

/** Basic / Advanced tabs above a calculator's inputs. Not in the Figma library yet. */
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
    <div>
      <div className="flex" role="tablist">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={value === o.value}
            onClick={() => onChange(o.value)}
            className={`flex-1 pb-3 text-body-small text-center outline-none transition-colors ${
              value === o.value ? 'text-black font-bold' : 'text-black/40'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="relative h-[2px] rounded-full bg-black/[0.08]">
        <motion.div
          className="absolute top-0 h-full rounded-full bg-irn"
          style={{ width: `${100 / options.length}%` }}
          animate={{ left: `${(index * 100) / options.length}%` }}
          transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        />
      </div>
    </div>
  )
}

