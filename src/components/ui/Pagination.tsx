import { Button } from './Button'

interface PaginationProps {
  currentPage: number
  lastPage: number
  total: number
  perPage: number
  onPageChange: (page: number) => void
  label?: string
}

export function Pagination({
  currentPage,
  lastPage,
  total,
  perPage,
  onPageChange,
  label = 'Pagination',
}: PaginationProps) {
  const firstItem = total > 0 ? (currentPage - 1) * perPage + 1 : 0
  const lastItem = Math.min(currentPage * perPage, total)

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Showing {firstItem}–{lastItem} of {total}
      </p>
      <nav
        aria-label={label}
        className="flex items-center justify-between gap-3 sm:justify-end"
      >
        <Button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          size="sm"
          type="button"
          variant="secondary"
        >
          Previous
        </Button>
        <span
          aria-live="polite"
          className="whitespace-nowrap text-sm text-muted"
        >
          Page {currentPage} of {lastPage}
        </span>
        <Button
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
          size="sm"
          type="button"
          variant="secondary"
        >
          Next
        </Button>
      </nav>
    </div>
  )
}
