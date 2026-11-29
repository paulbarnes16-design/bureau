/** Figma: PrimaryButton. 48px black pill, "Body Bold" in white. */
export default function PrimaryButton({
  children,
  onClick,
  className = '',
  type = 'button',
}: {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full h-12 px-4 rounded-full bg-black text-white text-body-bold hover:opacity-80 transition-opacity ${className}`}
    >
      {children}
    </button>
  )
}

/** Figma: SecondaryButton. 48px pill, #F5F5F5 fill, 6% border, "Body Bold" in black. Used for Export to CSV. */
export function SecondaryButton({ children, onClick, className = '' }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full h-12 px-4 rounded-full bg-elevated-2 ring-1 ring-inset ring-black/[0.06] text-black text-body-bold hover:bg-black/[0.06] transition-colors ${className}`}
    >
      {children}
    </button>
  )
}
