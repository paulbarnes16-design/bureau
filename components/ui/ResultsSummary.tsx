import Card from './Card'
import SectionTitle from './SectionTitle'
import PrimaryButton from './PrimaryButton'

/**
 * Figma: ResultsSummary.
 * Mobile: title, the two main values, the sentence and Calculate (opens the input sheet).
 * Desktop: title, values in two columns 64px apart, the sentence in Monument Normal 15/1.5 ("Body").
 */
export default function ResultsSummary({
  title,
  titleAs = 'h2',
  tag,
  mobileValues,
  desktopValues,
  summary,
  onCalculate,
}: {
  title: string
  titleAs?: 'h1' | 'h2'
  tag?: string
  mobileValues: React.ReactNode
  desktopValues: React.ReactNode
  summary: React.ReactNode
  onCalculate: () => void
}) {
  return (
    <Card>
      <SectionTitle title={title} as={titleAs} tag={tag} className="lg:h-[22px]" />
      <div className="lg:hidden flex flex-col gap-4">{mobileValues}</div>
      <div className="hidden lg:grid grid-cols-2 gap-x-16 gap-y-4">{desktopValues}</div>
      <p className="text-body text-black lg:py-2 [&_strong]:font-bold">{summary}</p>
      <PrimaryButton onClick={onCalculate} className="lg:hidden">Calculate</PrimaryButton>
    </Card>
  )
}
