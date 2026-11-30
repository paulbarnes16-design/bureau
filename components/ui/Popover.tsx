'use client'

import { AnimatePresence, motion } from 'framer-motion'

/**
 * Figma: Popover. Short explanation shown under a FieldTitle's "?".
 * Title in "Body Small Bold", text in "Body Small" (grey). Opens on hover, so no close button.
 */
export default function Popover({ id, open, title, text }: { id: string; open: boolean; title: string; text: string }) {
  return (
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="tooltip"
            aria-label={title}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-20 w-[328px] max-w-[calc(100vw-32px)] bg-elevated rounded-2xl shadow-card p-4 flex flex-col gap-2"
          >
            <p className="text-body-small-bold text-black">{title}</p>
            <p className="text-body-small text-subdued">{text}</p>
          </motion.div>
        )}
      </AnimatePresence>
  )
}
