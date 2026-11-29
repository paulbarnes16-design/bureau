'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Accordion, Card, CurrencyInput, CurrencyList, DataTable, Divider, DurationInput, FieldTitle, InputField,
  InputTabs, Legend, ListLink, ListSwitch, NavigationTitle, PercentInput, PrimaryButton, ResultsSummary,
  SectionTitle, SecondaryButton, Switch, TabBar, Tag, ValueRow,
} from '@/components/ui'
import { CURRENCIES, DEFAULT_INPUTS, calculate, type Currency } from '@/lib/calculate'

const LineChart = dynamic(() => import('@/components/LineChart'), { ssr: false })

const COLOURS = [
  { name: 'Background', value: '#F7F6F5' },
  { name: 'Elevated', value: '#FFFFFF' },
  { name: 'Elevated 2', value: '#F5F5F5' },
  { name: 'Subdued', value: '#5D5D5D' },
  { name: 'Black', value: '#000000' },
  { name: 'Magenta', value: '#F13B68' },
  { name: 'Chart navy', value: '#32344D' },
  { name: 'Chart amber', value: '#FFA100' },
  { name: 'Border 6%', value: 'rgba(0,0,0,0.06)' },
  { name: 'Border 16%', value: 'rgba(0,0,0,0.16)' },
]

// Named text styles from tailwind.config.ts (the same names as in Figma)
const TYPE = [
  { name: 'Subtitle (page title)', cls: 'text-subtitle', note: 'Monument Wide Bold 24 (18/1.2 on mobile)' },
  { name: 'Card Title', cls: 'text-card-title', note: 'Monument Wide Bold 15' },
  { name: 'Number', cls: 'text-number', note: 'Monument Narrow Bold 41' },
  { name: 'Body Small', cls: 'text-body-small', note: 'Monument Normal 13/1.4' },
  { name: 'Body Small Bold', cls: 'text-body-small-bold', note: 'Monument Normal Bold 13/1.2' },
  { name: 'Data', cls: 'text-data', note: 'Monument Normal 11 (graph and table)' },
  { name: 'Data Bold', cls: 'text-data-bold', note: 'Monument Normal Bold 11 (table headers)' },
  { name: 'Marginal Reg', cls: 'text-marginal', note: 'Fraktion Mono 11' },
  { name: 'Marginal Bold', cls: 'text-marginal-bold', note: 'Fraktion Mono Bold 11' },
  { name: 'Super marginal Bold', cls: 'text-super-marginal', note: 'Fraktion Mono Bold 9, uppercase' },
  { name: 'Nav', cls: 'text-nav', note: 'Fraktion Mono 13/16' },
  { name: 'Logo', cls: 'text-logo', note: 'Monument Wide Bold 12' },
]

function Section({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <p className="font-mono text-[12px] text-subdued">{name}</p>
      {children}
    </section>
  )
}

export default function LibraryShowcase() {
  const [tab, setTab] = useState<'weekly' | 'monthly' | 'yearly'>('monthly')
  const [inputTab, setInputTab] = useState<'basic' | 'advanced'>('basic')
  const [on, setOn] = useState(false)
  const [money, setMoney] = useState(1000)
  const [rate, setRate] = useState(5)
  const [years, setYears] = useState(5)
  const [open, setOpen] = useState(false)
  const [faq, setFaq] = useState(false)
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0] as Currency)
  const result = calculate(DEFAULT_INPUTS)

  return (
    <main className="min-h-screen bg-background px-4 lg:px-10 py-10 space-y-12 max-w-[1100px]">
      <header className="space-y-2">
        <h1 className="font-wide text-[24px] leading-none">Component library</h1>
        <p className="font-mono text-[12px]">Live components from components/ui, matching the Figma &ldquo;Components&rdquo; page.</p>
      </header>

      <Section name="Colours">
        <div className="grid grid-cols-3 lg:grid-cols-9 gap-3">
          {COLOURS.map((c) => (
            <div key={c.name} className="space-y-1">
              <div className="h-16 rounded-lg ring-1 ring-black/[0.06]" style={{ background: c.value }} />
              <p className="font-mono text-[11px] leading-tight">{c.name}<br /><span className="text-subdued">{c.value}</span></p>
            </div>
          ))}
        </div>
      </Section>

      <Section name="Text styles">
        <div className="space-y-3">
          {TYPE.map((t) => (
            <div key={t.name} className="flex items-baseline gap-6">
              <span className={`${t.cls} w-[420px] shrink-0`}>{t.name}</span>
              <span className="font-mono text-[11px] text-subdued">{t.note}</span>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid lg:grid-cols-2 gap-10">
        <Section name="SectionTitle · Tag">
          <Card as="div"><SectionTitle title="Results" tag="Inflation adjusted" /><Tag variant="nav">Beta</Tag></Card>
        </Section>
        <Section name="ValueRow">
          <Card as="div"><ValueRow label="Future value" value="£40,419.83" /></Card>
        </Section>
        <Section name="TabBar · InputTabs">
          <Card as="div">
            <TabBar options={[{ value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} value={tab} onChange={setTab} />
            <InputTabs options={[{ value: 'basic', label: 'Basic' }, { value: 'advanced', label: 'Advanced' }]} value={inputTab} onChange={setInputTab} />
          </Card>
        </Section>
        <Section name="InputField · FieldTitle (hover the ?)">
          <Card as="div">
            <InputField label="Initial Investment"><CurrencyInput value={money} onChange={setMoney} symbol="£" /></InputField>
            <InputField label="Interest rate"><PercentInput value={rate} onChange={setRate} /></InputField>
            <div>
              <FieldTitle label="Compound duration" />
              <div className="grid grid-cols-2 gap-4">
                <DurationInput value={years} onChange={setYears} unit="years" />
                <DurationInput value={0} onChange={() => {}} unit="months" />
              </div>
            </div>
          </Card>
        </Section>
        <Section name="ListSwitch · Switch · ListLink · Divider · CurrencyList">
          <Card as="div">
            <ListSwitch label="Adjust for inflation" subtitle="We default to 2.5%" checked={on} onChange={setOn} />
            <Switch checked={!on} onChange={(v) => setOn(!v)} />
            <Divider />
            <ListLink label="Change currency" open={open} onClick={() => setOpen(!open)} />
            {open && <CurrencyList currencies={CURRENCIES as Currency[]} selected={currency.code} onSelect={setCurrency} />}
          </Card>
        </Section>
        <Section name="PrimaryButton · SecondaryButton · NavigationTitle">
          <Card as="div">
            <NavigationTitle title="Input values" onClose={() => {}} />
            <PrimaryButton>Calculate</PrimaryButton>
            <SecondaryButton>Export to CSV</SecondaryButton>
          </Card>
        </Section>
        <Section name="Accordion">
          <Card as="div">
            <Accordion id="demo-faq" question="What is compound interest?" answer="Interest earned on your interest as well as on the money you put in." open={faq} onToggle={() => setFaq(!faq)} />
          </Card>
        </Section>
        <Section name="Legend">
          <Card as="div"><Legend items={[{ label: 'Deposits', color: '#32344D' }, { label: 'Compound interest', color: '#F13B68' }, { label: 'Third series', color: '#FFA100' }]} /></Card>
        </Section>
      </div>

      <Section name="ResultsSummary">
        <ResultsSummary
          title="Results"
          tag="Inflation adjusted"
          mobileValues={<><ValueRow label="Future value" value="£40,419.83" /><ValueRow label="Interest earned" value="£5,419.83" /></>}
          desktopValues={<><ValueRow label="Future value" value="£40,419.83" /><ValueRow label="All time rate of return" value="28.34%" /><ValueRow label="Interest earned" value="£5,419.83" /><ValueRow label="Compounded rate of return" value="5.12%" /></>}
          summary={<>Over <strong>5 years,</strong> starting with <strong>£5000</strong> returning <strong>5%</strong> annually and monthly payments of <strong>£500.</strong></>}
          onCalculate={() => {}}
        />
      </Section>

      <Section name="DataVis: Graph and DataTable">
        <Card as="div"><SectionTitle title="Graph" /><LineChart rows={result.rows} initialValue={DEFAULT_INPUTS.initialInvestment} /></Card>
        <Card as="div">
          <SectionTitle title="Table" />
          <DataTable columns={['Year', 'Deposits', 'Interest earned', 'Balance']} rows={result.rows.map((r) => [r.year, r.deposits.toLocaleString('en-GB'), r.interestEarned.toLocaleString('en-GB'), r.balance.toLocaleString('en-GB')])} />
        </Card>
      </Section>
    </main>
  )
}
