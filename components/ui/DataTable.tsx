/**
 * Figma: Data Vis / Table. Header row on #F5F5F5 in "Marginal Bold" (Fraktion Mono Bold 11),
 * rows in "Marginal Reg" (Fraktion Mono 11), 48px rows, every other row shaded.
 */
export default function DataTable({
  columns,
  rows,
  footer,
  firstColumn = 'w-14 lg:w-20',
}: {
  columns: React.ReactNode[]
  rows: React.ReactNode[][]
  /** Shown under the table, e.g. an Export to CSV button */
  footer?: React.ReactNode
  /** Width class for the first column */
  firstColumn?: string
}) {
  return (
    <div className="overflow-x-auto -mx-1 outline-none">
      <table className="w-full text-marginal text-black border-collapse table-fixed">
        <colgroup>
          <col className={firstColumn} />
          {columns.slice(1).map((_, i) => <col key={i} />)}
        </colgroup>
        <thead>
          <tr className="bg-elevated-2">
            {columns.map((c, i) => (
              <th key={i} className="h-12 p-2 text-left text-marginal-bold align-top">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 1 ? 'bg-elevated-2' : ''}>
              {row.map((cell, j) => (
                <td key={j} className="h-12 px-2 align-middle">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {footer && <div className="px-1 pt-3 pb-1">{footer}</div>}
    </div>
  )
}
