'use client'

import { useId } from 'react'
import { motion } from 'framer-motion'

/** Figma: TabBar / Tab. White pill, 16% border, 4px padding, 8px gaps; tabs in "Body Small" (Monument 13/1.3), active tab black. */
export default function TabBar<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  const id = useId()
  return (
    <div className="flex bg-elevated rounded-full ring-1 ring-inset ring-black/[0.16] p-1 gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`relative flex-1 py-2 text-body-small rounded-full outline-none ${
            value === opt.value ? 'text-background' : 'text-black hover:bg-black/5'
          }`}
        >
          {value === opt.value && (
            <motion.div
              layoutId={`${id}-pill`}
              className="absolute inset-0 bg-black rounded-full"
              transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            />
          )}
          <span className="relative z-10">{opt.label}</span>
        </button>
      ))}
    </div>
  )
}

