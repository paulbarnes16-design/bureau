'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Card from './Card'
import SectionTitle from './SectionTitle'
import NavigationTitle from './NavigationTitle'
import PrimaryButton from './PrimaryButton'

/** Figma: Inputs (desktop). Card titled "Input values"; title, fields and rows 24px apart. No Calculate button: results update live. */
export default function Inputs({ children }: { children: React.ReactNode }) {
  return (
    <Card as="div" className="lg:gap-6">
      {/* Figma: plain 18px title here, not a 22px SectionTitle; 24px between title, fields and rows */}
      <h2 className="h-[18px] flex items-center text-card-title text-black">Input values</h2>
      <div className="flex flex-col gap-6">{children}</div>
    </Card>
  )
}

/** Figma: Inputs (mobile). Full-height sheet with a Navigation title, the fields, and Calculate at the bottom. */
export function InputsSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  // Stop the page scrolling behind the sheet
  useEffect(() => {
    if (!open) return
    const scrollY = window.scrollY
    Object.assign(document.body.style, { position: 'fixed', top: `-${scrollY}px`, width: '100%', overflow: 'hidden' })
    document.documentElement.style.overflow = 'hidden'
    return () => {
      Object.assign(document.body.style, { position: '', top: '', width: '', overflow: '' })
      document.documentElement.style.overflow = ''
      window.scrollTo(0, scrollY)
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed z-40 backdrop-blur-sm"
            style={{ top: '-100px', bottom: '-100px', left: '-100px', right: '-100px' }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-label="Input values"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed inset-4 z-50 bg-elevated rounded-2xl shadow-card flex flex-col p-4 gap-4"
          >
            <NavigationTitle title="Input values" onClose={onClose} />
            <div className="flex-1 overflow-y-auto -mx-4 px-4 flex flex-col gap-3 pb-4">{children}</div>
            <PrimaryButton onClick={onClose}>Calculate</PrimaryButton>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
