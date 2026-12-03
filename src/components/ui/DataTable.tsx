import type { ReactNode } from 'react'

import { EmptyState } from './Feedback'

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
  onRowClick?: (row: Row) => void
  rowClassName?: (row: Row) => string
}

export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyTitle = 'Nothing to show yet',
  emptyDescription = 'New activity will appear here when it is available.',
  onRowClick,
  rowClassName,
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <EmptyState description={emptyDescription} title={emptyTitle} />
  }

  const isInteractive = Boolean(onRowClick)

  return (
    <div
      aria-label={`${caption} table`}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      role="region"
      tabIndex={0}
    >
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-canvas/60 text-xs font-medium text-muted">
            {columns.map((column) => (
              <th
                className={`whitespace-nowrap px-4 py-3 font-medium ${column.className ?? ''}`}
                key={column.key}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => {
            const extra = rowClassName?.(row) ?? ''
            return (
              <tr
                className={`transition-colors hover:bg-canvas/60 ${extra} ${
                  isInteractive ? 'cursor-pointer' : ''
                }`}
                key={getRowKey(row)}
                onClick={isInteractive ? () => onRowClick?.(row) : undefined}
                onKeyDown={
                  isInteractive
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onRowClick?.(row)
                        }
                      }
                    : undefined
                }
                role={isInteractive ? 'button' : undefined}
                tabIndex={isInteractive ? 0 : undefined}
              >
                {columns.map((column) => (
                  <td
                    className={`px-4 py-3.5 align-middle ${column.className ?? ''}`}
                    key={column.key}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}