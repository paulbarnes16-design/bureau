'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CURRENCIES, type CalcInputs, type Currency, type Freq, FREQ_LABELS } from '@/lib/calculate'
import { CurrencyInput, CurrencyList, Divider, DurationInput, FieldTitle, InputField, InputTabs, ListLink, ListSwitch, PercentInput, TabBar } from './ui'

const ph = () => (window as { posthog?: { capture: (e: string, p?: object) => void } }).posthog

const options = (fs: Freq[]) => fs.map((f) => ({ value: f, label: FREQ_LABELS[f] }))
/** Figma TabBar Variant3: four tabs for compounding */
const COMPOUND_OPTIONS = options(['daily', 'weekly', 'monthly', 'yearly'])
/** Figma TabBar three-tabs: payments and withdrawals */
const FREQ_OPTIONS = options(['weekly', 'monthly', 'yearly'])

/** Compound interest fields. The card around them (Inputs or InputsSheet) comes from the layout. */
export default function InputPanel({ values, onChange }: { values: CalcInputs; onChange: (patch: Partial<CalcInputs>) => void }) {
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [inputTab, setInputTab] = useState<'basic' | 'advanced'>('basic')
  const sym = values.currency.symbol

  return (
    <>
      <InputTabs
        options={[{ value: 'basic', label: 'Basic' }, { value: 'advanced', label: 'Advanced' }]}
        value={inputTab}
        onChange={setInputTab}
      />

      {inputTab === 'basic' ? (
        <>
          <InputField label="Initial Investment">
            <CurrencyInput value={values.initialInvestment} onChange={(v) => onChange({ initialInvestment: v })} symbol={sym} step={1000} />
          </InputField>
          <InputField label="Interest rate">
            <PercentInput value={values.interestRate} onChange={(v) => onChange({ interestRate: v })} />
          </InputField>
          <InputField label="Compound frequency">
            <TabBar options={COMPOUND_OPTIONS} value={values.compoundFreq} onChange={(v) => onChange({ compoundFreq: v })} />
          </InputField>
          <div>
            <FieldTitle label="Compound duration" />
            <div className="grid grid-cols-2 gap-4">
              <DurationInput value={values.durationYears} onChange={(v) => onChange({ durationYears: v })} unit="years" />
              <DurationInput value={values.durationMonths} onChange={(v) => onChange({ durationMonths: v })} unit="months" />
            </div>
          </div>
          <InputField label="Additional contributions (optional)">
            <CurrencyInput value={values.additionalPayments} onChange={(v) => onChange({ additionalPayments: v })} symbol={sym} />
          </InputField>
          <InputField label="Additional contributions frequency">
            <TabBar options={FREQ_OPTIONS} value={values.additionalPaymentsFreq} onChange={(v) => onChange({ additionalPaymentsFreq: v })} />
          </InputField>
          <Divider />
          <ListSwitch
            label="Adjust for inflation"
            subtitle={`We default to ${values.inflationRate}%`}
            checked={values.adjustForInflation}
            onChange={(v) => { onChange({ adjustForInflation: v }); ph()?.capture('inflation_toggled', { enabled: v }) }}
          />
          <div>
            <ListLink label="Change currency" open={currencyOpen} onClick={() => setCurrencyOpen((o) => !o)} />
            <AnimatePresence initial={false}>
              {currencyOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className="overflow-hidden px-4 -mx-4 pb-4 -mb-4"
                >
                  <div className="pt-3">
                    <CurrencyList
                      currencies={CURRENCIES as Currency[]}
                      selected={values.currency.code}
                      onSelect={(c) => { onChange({ currency: c }); ph()?.capture('currency_changed', { currency: c.code }) }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      ) : (
        <>
          <InputField label="Inflation rate">
            <PercentInput value={values.inflationRate} onChange={(v) => onChange({ inflationRate: v })} />
          </InputField>
          <InputField label="Tax-free interest amount">
            <CurrencyInput value={values.taxFreeAmount} onChange={(v) => onChange({ taxFreeAmount: v })} symbol={sym} />
          </InputField>
          <InputField label="Tax rate on interest">
            <PercentInput value={values.taxRate} onChange={(v) => onChange({ taxRate: v })} />
          </InputField>
          <InputField label="Management fee %">
            <PercentInput value={values.managementFee} onChange={(v) => onChange({ managementFee: v })} />
          </InputField>
          <InputField label="Annual increase in contributions %">
            <PercentInput value={values.depositGrowthRate} onChange={(v) => onChange({ depositGrowthRate: v })} />
          </InputField>
          <ListSwitch label="Deposits at start of period" checked={values.depositsAtStart} onChange={(v) => onChange({ depositsAtStart: v })} />
          <InputField label="Withdrawals (optional)">
            <CurrencyInput value={values.withdrawals} onChange={(v) => onChange({ withdrawals: v })} symbol={sym} />
          </InputField>
          <TabBar options={FREQ_OPTIONS} value={values.withdrawalsFreq} onChange={(v) => onChange({ withdrawalsFreq: v })} />
        </>
      )}
    </>
  )
}
