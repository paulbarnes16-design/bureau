'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Accordion, PrimaryButton } from './ui'
import StatementUpload, { RESULTS } from './StatementUpload'
import { demoTransactions } from '@/lib/statement/demo'
import { setStatements } from '@/lib/statement/store'
import type { FaqItem } from '@/lib/schemas'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** Figma desktop: 01 to 02 is 312px, 02 to 03 is 212px and 03 to "Why" is 581px (top to top) */
const STEP_HEIGHT = ['lg:min-h-[312px]', 'lg:min-h-[212px]', 'lg:min-h-[581px]']

/** Badge text that runs round the circle next to the hero */
const BADGE = 'NO PERSONAL DATA STORED • NO SIGN UP • '

function Badge() {
  return (
    <div className="relative size-[150px] lg:size-[180px] flex-shrink-0" aria-hidden>
      <svg viewBox="0 0 215 215" className="absolute inset-0 size-full animate-[spin_30s_linear_infinite] motion-reduce:animate-none">
        <defs>
          <path id="badge-circle" d="M107.5,107.5 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <text className="font-[family-name:var(--font-fraktion)] font-bold" fontSize="16.5" fill="#000">
          <textPath href="#badge-circle" textLength="500" lengthAdjust="spacing">{BADGE}</textPath>
        </text>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/statement/heart.svg" alt="" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[27%]" />
    </div>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="text-subtitle-sm lg:text-subtitle text-black">{children}</h2>
}

/**
 * Bank statement analyser landing page. "Start saving money" opens the Add statements lightbox, which leads to the results page.
 * Statements are read entirely in the browser and only held in memory; nothing is uploaded.
 */
export default function StatementAnalyser({ faqs, howItWorks }: { faqs: FaqItem[]; howItWorks: FaqItem[] }) {
  const router = useRouter()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  function loadDemo() {
    const txs = demoTransactions()
    setStatements({
      files: [{ name: 'Example statement', transactions: txs, matched: txs.length - 1, checked: txs.length - 1, minBalance: Math.min(...txs.map((t) => t.balance!)) }],
      isDemo: true,
    })
    ph()?.capture('statement_analysed', { tool: 'statement', source: 'demo' })
    router.push(RESULTS)
  }

  return (
    // ph-no-capture: analytics never record clicks or text in here
    // Figma: the hero frame starts right under the 83px nav, so 27px here rather than the shell's 40px
    <div className="ph-no-capture lg:!mt-[27px]">
      {/* Hero. Figma 1251:1361: "Start saving money" opens the Add statements lightbox, "See example" opens the example results. */}
      <div className="flex items-start lg:items-center justify-between gap-6 pt-4 lg:pt-[34px] lg:pb-[69px]">
        <div className="flex flex-col gap-6 max-w-[880px]">
          <div className="flex flex-col gap-4">
            <p className="font-[family-name:var(--font-wide)] font-bold text-black text-[32px] leading-[1.1] lg:text-[72px] lg:leading-[1.33]">
              $%&amp;# worthless subscriptions
            </p>
            <p className="font-[family-name:var(--font-ui)] text-[15px] leading-[1.4] lg:leading-[22px] text-black max-w-[560px]">
              Save money on worthless subscriptions. See what you are paying and how you can save.
            </p>
          </div>
          <div className="flex items-center gap-[10px]">
            <PrimaryButton onClick={() => setUploadOpen(true)} className="!w-auto sm:!w-[309px] px-6">Start saving money</PrimaryButton>
            <button type="button" onClick={loadDemo} className="h-12 px-[22px] text-body-small-bold text-black hover:underline whitespace-nowrap">See example</button>
          </div>
        </div>
        <div className="hidden sm:block lg:mr-[106px]">
          <Badge />
        </div>
      </div>

      <StatementUpload open={uploadOpen} onClose={() => setUploadOpen(false)} />

      {/* Banner, full width */}
      <div className="-mx-4 lg:-mx-10 mt-6 lg:mt-0 lg:h-[82px] bg-black/[0.02] px-4 lg:px-[160px] py-5 lg:py-0 flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-between gap-x-6 gap-y-2">
        {['Free to use', 'We can\u2019t read your statements', 'Account details private', 'No files kept'].map((t, i) => (
          <span key={t} className="contents">
            {i > 0 && <span className="font-[family-name:var(--font-wide)] font-bold text-[24px] lg:text-[32px] leading-none text-black translate-y-1 hidden lg:block" aria-hidden>*</span>}
            <span className="font-[family-name:var(--font-wide)] font-bold text-[11px] lg:text-[15px] text-black text-center">{t}</span>
          </span>
        ))}
      </div>

      {/* How it works */}
      <section className="mt-12 lg:mt-[91px]">
        <SectionHeading>How it works</SectionHeading>
        <ol className="mt-6 lg:mt-[27px] space-y-12 lg:space-y-0">
          {howItWorks.slice(0, 3).map((step, i) => (
            <li key={step.question} className={`max-w-[560px] lg:max-w-[720px] ${STEP_HEIGHT[i]} ${i === 1 ? 'lg:ml-[calc(50%-54px)]' : ''}`}>
              <p className="font-[family-name:var(--font-fraktion)] text-[56px] lg:text-[75px] leading-none text-black">{String(i + 1).padStart(2, '0')}</p>
              <p className="text-card-title text-black mt-4">{step.question}</p>
              <p className="text-body-small text-black mt-2">{step.answer}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why */}
      <section className="mt-16 lg:mt-0">
        <SectionHeading>Why have we built this?</SectionHeading>
      </section>

      {/* FAQs */}
      <section className="mt-16 lg:mt-[214px]">
        <SectionHeading>FAQs</SectionHeading>
        <div className="mt-4 lg:mt-[50px] flex flex-col lg:gap-5">
          {faqs.map((faq, i) => (
            <Accordion
              key={i}
              id={`statement-faq-${i}`}
              question={faq.question}
              answer={faq.answer}
              open={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? null : i)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
