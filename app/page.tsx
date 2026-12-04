import StatementAnalyser from '@/components/StatementAnalyser'
import SiteShell from '@/components/SiteShell'
import { HOW_IT_WORKS } from '@/lib/how-it-works'
import { pageMetadata } from '@/lib/page-meta'
import { buildAppSchema, buildFaqSchema, ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, type FaqItem } from '@/lib/schemas'
import { SITE_URL } from '@/lib/tools'

// The statement analyser is the home page; /statement-analyser redirects here (next.config.ts)
const PATH = ''
const DESCRIPTION =
  'Free bank statement analyser. Drop in a PDF or CSV statement from any UK bank to find every subscription, bills that went up and money you could save. Read on your device, never uploaded.'

export const metadata = pageMetadata({
  path: PATH,
  title: 'Bank Statement Analyser: Find Subscriptions and Save Money | bureau.money',
  description: DESCRIPTION,
})

const faqs: FaqItem[] = [
  {
    question: 'Is it safe to upload my bank statement?',
    answer:
      'Your statement is never uploaded. It\'s read by your own browser, on your phone or computer, and nothing is sent to us or stored. When you close or refresh the page it\'s gone. We only count that someone used the tool, never any amounts, names or transactions.',
  },
  {
    question: 'Which banks does it work with?',
    answer:
      'Any UK bank or building society, including Barclays, HSBC, Lloyds, Halifax, NatWest, Santander, Nationwide, TSB, Monzo, Starling and Revolut. It doesn\'t rely on knowing your bank\'s layout: it finds the dates, descriptions, amounts and balances on the page, then checks every running balance to make sure nothing was missed.',
  },
  {
    question: 'How do I get my bank statement as a PDF?',
    answer:
      'In your banking app or online banking, look for Statements or Documents and download the PDF. Most apps also let you export transactions as a CSV file, which works too. Paper statements that have been scanned or photographed can\'t be read, because they contain no text.',
  },
  {
    question: 'How many months should I use?',
    answer:
      'Two or three months is best. A payment has to repeat for us to know it\'s regular, so with one month we can only spot subscriptions and bills we recognise by name. Twelve months will also catch yearly subscriptions such as Amazon Prime paid annually.',
  },
  {
    question: 'How do I cancel a subscription?',
    answer:
      'Cancel through the company\'s website or app, usually under Account or Billing. Cancelling the payment at your bank doesn\'t always end the contract, so cancel with the company first. For subscriptions paid by card, your bank can also stop future payments if the company won\'t.',
  },
  {
    question: 'How do I get a cheaper broadband, mobile or energy deal?',
    answer:
      'When a contract ends, prices usually go up. Ring your provider and ask for their best deal for existing customers, or compare deals and switch. If your phone is paid off, a SIM-only deal is usually much cheaper. If you get Universal Credit or certain other benefits, ask about social tariffs for broadband and water.',
  },
  {
    question: 'Why is my money "sitting idle"?',
    answer:
      'If your balance never dropped below a certain amount, that money wasn\'t needed for spending. Most current accounts pay little or no interest, so moving it into an easy-access savings account or a cash ISA could earn more, while you can still get to it.',
  },
]

export default function Home() {
  return (
    <SiteShell
      title="Bank Statement Analyser"
      currentHref="/"
      hideTitle
      simpleFooter
      schemas={[WEBSITE_SCHEMA, ORGANIZATION_SCHEMA, buildAppSchema(`${SITE_URL}${PATH}`, DESCRIPTION, 'GBP', 'Bank Statement Analyser'), buildFaqSchema(faqs)]}
    >
      <StatementAnalyser faqs={faqs} howItWorks={HOW_IT_WORKS.statement} />
    </SiteShell>
  )
}
