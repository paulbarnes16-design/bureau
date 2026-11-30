'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Accordion, PrimaryButton, SecondaryButton } from './ui'
import { combine } from '@/lib/statement/analyse'
import { demoTransactions } from '@/lib/statement/demo'
import { setStatements, useStatements, type Loaded } from '@/lib/statement/store'
import type { FaqItem } from '@/lib/schemas'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** A rounded count, so analytics never hold exact figures from someone's statement */
const bucket = (n: number) => (n < 50 ? '<50' : n < 200 ? '50-199' : n < 500 ? '200-499' : '500+')

const RESULTS = '/statement-analyser/results'
/** Figma "Upload box": up to three files show before "View all" */
const SHOWN = 3
/** Figma desktop: 01 to 02 is 312px, 02 to 03 and 03 to "Why" are 212px (top to top) */
const STEP_HEIGHT = ['lg:min-h-[312px]', 'lg:min-h-[212px]', 'lg:min-h-[212px]']

/** Badge text that runs round the circle next to the hero */
const BADGE = 'NO PERSONAL DATA STORED • NO SIGN UP • '

function Badge() {
  return (
    <div className="relative size-[150px] lg:size-[215px] flex-shrink-0" aria-hidden>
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
 * Bank statement analyser landing page: upload, then "Lets go" opens the results page.
 * Statements are read entirely in the browser and only held in memory; nothing is uploaded.
 */
export default function StatementAnalyser({ faqs, howItWorks }: { faqs: FaqItem[]; howItWorks: FaqItem[] }) {
  const router = useRouter()
  const { files, isDemo } = useStatements()
  const own = isDemo ? [] : files
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function addFiles(list: FileList | File[]) {
    setError(null)
    setBusy(true)
    const { readStatement, StatementError } = await import('@/lib/statement/read-file')
    const loaded: Loaded[] = [...own]
    const errors: string[] = []
    let source = 'pdf'
    for (const file of Array.from(list)) {
      try {
        const r = await readStatement(file)
        source = r.source
        loaded.push({ name: file.name, transactions: r.transactions, matched: r.balanceMatched, checked: r.balanceChecked, minBalance: r.minBalance })
      } catch (e) {
        if (process.env.NODE_ENV !== 'production') console.error(e)
        const reason = e instanceof StatementError ? e.reason : 'error'
        errors.push(`${file.name}: ${e instanceof StatementError ? e.message : 'We couldn\'t read this file.'}`)
        ph()?.capture('statement_failed', { tool: 'statement', reason })
      }
    }
    setStatements({ files: loaded, isDemo: false })
    setBusy(false)
    if (errors.length) setError(errors.join(' '))
    if (loaded.length) {
      const chk = loaded.reduce((s, f) => s + f.checked, 0)
      const ok = loaded.reduce((s, f) => s + f.matched, 0)
      ph()?.capture('statement_analysed', {
        tool: 'statement',
        source,
        files: loaded.length,
        transactions: bucket(combine(loaded.map((f) => f.transactions)).length),
        balance_check: chk === 0 ? 'none' : ok / chk >= 0.95 ? 'pass' : 'partial',
      })
    }
  }

  function loadDemo() {
    const txs = demoTransactions()
    setStatements({
      files: [{ name: 'Example statement', transactions: txs, matched: txs.length - 1, checked: txs.length - 1, minBalance: Math.min(...txs.map((t) => t.balance!)) }],
      isDemo: true,
    })
    ph()?.capture('statement_analysed', { tool: 'statement', source: 'demo' })
    router.push(RESULTS)
  }

  const browse = () => inputRef.current?.click()
  const shown = showAll ? own : own.slice(0, SHOWN)

  return (
    // ph-no-capture: analytics never record clicks or text in here
    // Figma: the hero frame starts right under the 83px nav, so 27px here rather than the shell's 40px
    <div className="ph-no-capture lg:!mt-[27px]">
      {/* Hero */}
      <div className="flex items-start lg:items-center justify-between gap-6 pt-4 lg:p-[10px] lg:pr-0">
        <div className="flex flex-col gap-4 max-w-[760px]">
          <p className="font-[family-name:var(--font-wide)] font-bold text-black text-[32px] leading-[1.1] lg:text-[56px] lg:leading-[79px]">
            $%&amp;# worthless subscriptions
          </p>
          <p className="font-[family-name:var(--font-ui)] text-[15px] leading-[1.4] lg:leading-[22px] text-black max-w-[560px]">
            See where your money goes, what you pay every month and what you could cut.
          </p>
        </div>
        <div className="hidden sm:block lg:mr-[98px]">
          <Badge />
        </div>
      </div>

      {/* Figma: Upload box. Default, then the files read ("3 files uploaded"), with "View all" past three. */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files) }}
        className={`relative mx-auto mt-6 lg:mt-[25px] max-w-[805px] min-h-[320px] lg:min-h-[360px] rounded-2xl border-[3px] border-dashed p-[5px] flex transition-colors ${
          dragging ? 'border-[rgba(0,81,255,0.7)]' : 'border-[rgba(0,81,255,0.3)]'
        }`}
      >
        <div className="relative flex-1 rounded-lg overflow-hidden">
          <Image src="/statement/upload-gradient.png" alt="" fill sizes="805px" className="object-cover opacity-30 pointer-events-none" priority />
          <div className="relative h-full flex flex-col items-center justify-center text-center gap-4 px-4 py-8" aria-live="polite">
            {own.length === 0 ? (
              <>
                <h2 className="text-subtitle-sm lg:text-subtitle text-black">Upload statements</h2>
                <p className="text-body-small text-black">PDF or CSV. 2 or more works best :)</p>
                <p className="text-body-small text-black mt-6">{busy ? 'Reading…' : 'Drop files here or'}</p>
                <SecondaryButton onClick={browse} className="!bg-white hover:!bg-white/70">Browse</SecondaryButton>
              </>
            ) : (
              <>
                <p className="text-body-small text-black">
                  {busy ? 'Reading…' : `${own.length} ${own.length === 1 ? 'file' : 'files'} uploaded`}
                </p>
                <ul className="w-full max-w-[404px] flex flex-col gap-2 mt-4">
                  {shown.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="bg-white/50 rounded px-4 py-[11px] text-left text-body-small-bold text-black truncate">
                      {f.name}
                    </li>
                  ))}
                </ul>
                {own.length > SHOWN && (
                  <button type="button" onClick={() => setShowAll((v) => !v)} className="text-body-small text-black hover:underline">
                    {showAll ? 'Show fewer' : 'View all'}
                  </button>
                )}
                <SecondaryButton onClick={browse} className="!bg-white hover:!bg-white/70 mt-4">Browse</SecondaryButton>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.csv,.txt,application/pdf,text/csv"
              multiple
              className="hidden"
              onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }}
            />
          </div>
        </div>
      </div>

      {error && <p className="max-w-[805px] mx-auto mt-3 text-center text-body-small text-irn">{error}</p>}

      <div className="relative mt-6 lg:mt-[25px] flex flex-col items-center gap-3 lg:gap-0">
        <PrimaryButton
          onClick={() => { if (own.length && !busy) router.push(RESULTS) }}
          className={`!w-[154px] ${own.length && !busy ? '' : '!opacity-30 cursor-not-allowed'}`}
        >
          Lets go
        </PrimaryButton>
        {own.length === 0 && (
          <button type="button" onClick={loadDemo} className="text-body-small text-black underline hover:text-irn lg:absolute lg:top-[calc(100%+4px)]">Or try an example</button>
        )}
      </div>

      {/* Banner, full width */}
      <div className="-mx-4 lg:-mx-10 mt-6 lg:mt-[28px] lg:h-[82px] bg-black/[0.02] px-4 lg:px-[160px] py-5 lg:py-0 flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-between gap-x-6 gap-y-2">
        {['Free to use', 'We can\u2019t read your statements', 'Account details private', 'No files kept'].map((t, i) => (
          <span key={t} className="contents">
            {i > 0 && <span className="font-[family-name:var(--font-wide)] font-bold text-[24px] lg:text-[32px] leading-none text-black translate-y-1 hidden lg:block" aria-hidden>*</span>}
            <span className="font-[family-name:var(--font-wide)] font-bold text-[11px] lg:text-[15px] text-black text-center">{t}</span>
          </span>
        ))}
      </div>

      {/* How it works */}
      <section className="mt-12 lg:mt-[163px]">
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
