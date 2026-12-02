import type { ReactNode } from 'react'

export interface TableColumn<Row> {
  key: string
  header: string
  render: (row: Row) => ReactNode
  className?: string
}

interface DataTableProps<Row> {
  columns: TableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string | number
  caption: string
  emptyTitle?: string
  emptyDescription?: string
}

export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyTitle = 'Nothing to show yet',
  emptyDescription = 'New activity will appear here when it is available.',
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <p className="font-semibold text-ink">{emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{emptyDescription}</p>
      </div>
    )
  }

  return (
    <div
      aria-label={`${caption} table`}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600"
      role="region"
      tabIndex={0}
    >
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-surface/50 text-xs uppercase tracking-wider text-muted">
            {columns.map((column) => (
              <th
                className={`px-5 py-4 font-semibold ${column.className ?? ''}`}
                key={column.key}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/50">
          {rows.map((row) => (
            <tr
              className="group transition-colors hover:bg-canvas/50"
              key={getRowKey(row)}
            >
              {columns.map((column) => (
                <td
                  className={`px-5 py-4 align-middle ${column.className ?? ''}`}
                  key={column.key}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
