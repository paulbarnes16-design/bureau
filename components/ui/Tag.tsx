/**
 * Figma: Tag. "Super marginal Bold" (Fraktion Mono Bold 9, uppercase) on black.
 * `card` is the tag in section titles ("Inflation adjusted"); `nav` is the BETA tag next to the logo.
 */
export default function Tag({ children, variant = 'card' }: { children: React.ReactNode; variant?: 'card' | 'nav' }) {
  return variant === 'nav' ? (
    <span className="px-1.5 py-px bg-black text-background text-super-marginal rounded-[3px] !leading-[13px] lg:!leading-normal">
      {children}
    </span>
  ) : (
    <span className="px-1.5 py-0.5 bg-black text-white text-super-marginal rounded-[5px] whitespace-nowrap">
      {children}
    </span>
  )
}
