'use client'

import { useState } from 'react'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

/** Figma: Copy (24). Magenta copy icon; shows a tick for 1.5s after copying. */
export default function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
      ph()?.capture('value_copied', { value })
    } catch {}
  }

  return (
    <button onClick={handleCopy} className="text-irn hover:opacity-70 transition-opacity flex-shrink-0" aria-label="Copy value">
      {copied ? (
        <svg width="24" height="24" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="round" aria-hidden>
          <path d="M3 9l4 4 8-8" />
        </svg>
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M14 8a1 1 0 011 1v11a1 1 0 01-.9 1H3a1 1 0 01-1-1V9a1 1 0 011-1h11zM4 19h9v-9H4v9zM20 2a1 1 0 011 1v11a1 1 0 01-.9 1H17v-2h2V4h-9v2H8V3a1 1 0 011-1h11z" />
        </svg>
      )}
    </button>
  )
}
