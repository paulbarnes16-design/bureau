'use client'

import { motion } from 'framer-motion'
import Switch from './Switch'

/** Figma: List Switch (Default). Label in "Body Small", optional grey subtitle in "Marginal Reg", Switch on the right. */
export default function ListSwitch({
  label,
  subtitle,
  checked,
  onChange,
}: {
  label: string
  subtitle?: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-end gap-[11px] py-[7px]">
      <div className="flex-1 flex flex-col gap-[3px] min-w-0">
        <p className="text-body-small text-black">{label}</p>
        {subtitle && <p className="text-marginal text-subdued">{subtitle}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  )
}

/** Figma: List Switch (Variant2). A row with a right chevron, e.g. "Change currency"; the chevron turns down when open. */
export function ListLink({ label, open, onClick }: { label: string; open?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} className="w-full flex items-center justify-between gap-[11px] py-[7px]">
      <span className="text-body-small text-black">{label}</span>
      <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.18 }} className="text-black">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M8.8 3l9.2 9.2-9.2 9.2" />
        </svg>
      </motion.span>
    </button>
  )
}

/** Figma: Divider between field groups. */
export function Divider() {
  return <hr className="border-0 h-px bg-black/[0.06]" />
}
