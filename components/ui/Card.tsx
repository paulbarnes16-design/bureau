/**
 * Figma: card shell used by ResultsSummary, DataVis, FAQs and Inputs.
 * White, 16px corners, 1px 6% border and the Lighting shadow (shadow-card).
 * Padding and the gap between children follow Figma: 16 / 32 on mobile, 24 / 16 on desktop.
 */
export default function Card({
  children,
  className = '',
  as: Tag = 'section',
}: {
  children: React.ReactNode
  className?: string
  as?: 'section' | 'div'
}) {
  return (
    <Tag className={`bg-elevated rounded-2xl shadow-card flex flex-col gap-8 p-4 lg:gap-4 lg:p-6 ${className}`}>
      {children}
    </Tag>
  )
}
