'use client'

import { useId, useState } from 'react'
import Link from 'next/link'
import Card from './Card'
import SectionTitle from './SectionTitle'
import Accordion from './Accordion'
import type { FaqItem } from '@/lib/schemas'

export interface RelatedLink {
  href: string
  title: string
}

/** Figma: FAQs. Card with a SectionTitle and one Accordion per question. Also used for "How it works". */
export default function FAQs({ title = 'FAQs', items, related }: { title?: string; items: FaqItem[]; related?: RelatedLink[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const id = useId()
  if (!items.length) return null
  return (
    <Card>
      <SectionTitle title={title} className="h-12 lg:h-auto" />
      {items.map((faq, i) => (
        <Accordion
          key={i}
          id={`${id}-${i}`}
          question={faq.question}
          answer={faq.answer}
          open={open === i}
          onToggle={() => setOpen(open === i ? null : i)}
        />
      ))}
      {!!related?.length && (
        <div className="pt-4 border-t border-black/[0.06]">
          <p className="text-marginal text-subdued mb-2">More questions</p>
          <ul className="space-y-1.5">
            {related.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-body-small text-black underline hover:text-irn transition-colors">{l.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
