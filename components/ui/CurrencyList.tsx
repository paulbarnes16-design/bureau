'use client'

import type { Currency } from '@/lib/calculate'

/** Figma: CurrencySelector. 56px tile, 8px corners; active is black with a #5E5E5E border. */
export function CurrencySelector({ symbol, active }: { symbol: string; active: boolean }) {
  return (
    <span className={`size-14 rounded-lg border-2 flex items-center justify-center flex-shrink-0 font-ui font-bold text-[20px] leading-[1.2] shadow-[6px_5px_30px_rgba(0,0,0,0.04)] ${
      active ? 'bg-black border-[#5e5e5e] text-white' : 'bg-elevated border-white text-black'
    }`}>
      {symbol}
    </span>
  )
}

/** Figma: List. CurrencySelector, name in Monument Normal 15 ("Body") and a boxed tick when selected. */
export default function CurrencyList({ currencies, selected, onSelect }: { currencies: Currency[]; selected: string; onSelect: (c: Currency) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {currencies.map((c) => {
        const active = c.code === selected
        return (
          <button key={c.code} type="button" onClick={() => onSelect(c)} aria-pressed={active} className="w-full flex items-center gap-4">
            <CurrencySelector symbol={c.symbol} active={active} />
            <span className="flex-1 text-left text-body text-black">{c.name}</span>
            {active && (
              <span className="size-6 flex items-center justify-center flex-shrink-0" aria-hidden>
                <span className="size-[18px] rounded-[3px] bg-black flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth="2.5" strokeLinejoin="round">
                    <path d="M2 7l3.5 3.5L12 3" />
                  </svg>
                </span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
