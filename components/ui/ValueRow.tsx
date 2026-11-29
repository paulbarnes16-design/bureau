import CopyButton from './CopyButton'

/**
 * Figma: ValueRows = ValueLockup + Copy.
 * Label in "Marginal Reg" (Fraktion Mono 11), value in "Number" (Monument Narrow Bold 41).
 */
export default function ValueRow({
  label,
  value,
  copyValue,
}: {
  label: string
  value: React.ReactNode
  /** Text copied to the clipboard; defaults to `value` when it is a string. Omit the copy button with `copyValue={null}`. */
  copyValue?: string | null
}) {
  const copy = copyValue === undefined ? (typeof value === 'string' ? value : null) : copyValue
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col gap-2 min-w-0">
        <p className="text-marginal text-black">{label}</p>
        <p className="text-number text-black whitespace-nowrap">{value}</p>
      </div>
      {copy && <CopyButton value={copy} />}
    </div>
  )
}
