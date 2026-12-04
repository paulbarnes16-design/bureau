'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Card from './Card'
import SectionTitle from './SectionTitle'
import PrimaryButton from './PrimaryButton'

export interface MobilePage {
  values: React.ReactNode
  summary: React.ReactNode
}

const slide = {
  enter: (d: number) => ({ x: d * 30, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d * -30, opacity: 0 }),
}

/** Mobile results in pages: swipe left/right or tap a dot. Each page has its own two values and sentence. */
function MobilePages({ pages }: { pages: MobilePage[] }) {
  const [page, setPage] = useState(0)
  const [dir, setDir] = useState(1)
  const go = (p: number) => {
    if (p < 0 || p >= pages.length || p === page) return
    setDir(p > page ? 1 : -1)
    setPage(p)
  }
  return (
    <div className="lg:hidden flex flex-col gap-4">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.05}
        onDragEnd={(_, info) => {
          if (info.offset.x < -40) go(page + 1)
          if (info.offset.x > 40) go(page - 1)
        }}
        className="touch-pan-y"
      >
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={page}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.18 }}
            className="flex flex-col gap-4"
          >
            {pages[page].values}
            <p className="text-body-small text-black [&_strong]:font-bold">{pages[page].summary}</p>
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="flex items-center justify-center gap-2">
        {pages.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show results page ${i + 1} of ${pages.length}`}
            aria-current={i === page ? 'true' : undefined}
            className={`w-1.5 h-1.5 rounded-full transition-colors ${i === page ? 'bg-black' : 'bg-black/20'}`}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Figma: ResultsSummary.
 * Mobile: title, the two main values, the sentence and Calculate (opens the input sheet).
 * Mobile with `mobilePages` (compound interest): swipeable pages of two values and their own sentence, with dots.
 * Desktop: title, values in two columns 64px apart, the sentence in "Body Small" with the figures in bold.
 */
export default function ResultsSummary({
  title,
  titleAs = 'h2',
  tag,
  mobileValues,
  mobilePages,
  desktopValues,
  summary,
  onCalculate,
}: {
  title: string
  titleAs?: 'h1' | 'h2'
  tag?: string
  mobileValues: React.ReactNode
  /** Replaces mobileValues and the sentence on mobile with swipeable pages */
  mobilePages?: MobilePage[]
  desktopValues: React.ReactNode
  summary: React.ReactNode
  onCalculate: () => void
}) {
  return (
    <Card>
      <SectionTitle title={title} as={titleAs} tag={tag} />
      {mobilePages ? <MobilePages pages={mobilePages} /> : <div className="lg:hidden flex flex-col gap-4">{mobileValues}</div>}
      <div className="hidden lg:grid grid-cols-2 gap-x-16 gap-y-4">{desktopValues}</div>
      <p className={`text-body-small text-black lg:py-2 [&_strong]:font-bold ${mobilePages ? 'hidden lg:block' : ''}`}>{summary}</p>
      <PrimaryButton onClick={onCalculate} className="lg:hidden">Calculate</PrimaryButton>
    </Card>
  )
}
