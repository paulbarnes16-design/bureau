import Tag from './Tag'

/** Figma: SectionTitle. 22px row: "Card Title" (Monument Wide Bold 15) with an optional Tag on the right. */
export default function SectionTitle({
  title,
  tag,
  as: Heading = 'h2',
  className = '',
}: {
  title: React.ReactNode
  tag?: React.ReactNode
  as?: 'h1' | 'h2' | 'h3'
  className?: string
}) {
  return (
    <div className={`flex items-center gap-4 min-h-[22px] ${className}`}>
      <Heading className="flex-1 text-card-title text-black">{title}</Heading>
      {tag && <Tag>{tag}</Tag>}
    </div>
  )
}
