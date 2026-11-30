'use client'

import { motion } from 'framer-motion'

/**
 * Figma: Accordian. Question in "Body Small", answer in "Body Small" grey 12px below; the plus turns into a cross when open.
 * The answer stays in the page when closed so search engines can read it.
 */
export default function Accordion({
  id,
  question,
  answer,
  open,
  onToggle,
}: {
  id: string
  question: string
  answer: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 py-2.5 text-left rounded-lg group"
        aria-expanded={open}
        aria-controls={id}
      >
        <span className="flex-1 text-body-small text-black group-hover:text-irn transition-colors">{question}</span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.18, ease: 'easeInOut' }}
          className="flex-shrink-0 text-black group-hover:text-irn transition-colors"
          aria-hidden
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="1" x2="8" y2="15" />
            <line x1="1" y1="8" x2="15" y2="8" />
          </svg>
        </motion.span>
      </button>
      <motion.div
        id={id}
        initial={false}
        animate={open ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="overflow-hidden"
        inert={!open}
      >
        <div className="pt-3 pr-8 text-body-small text-subdued space-y-3">
          {answer.split('\n\n').map((para, j) => (
            <p key={j} className="whitespace-pre-line">{para}</p>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
