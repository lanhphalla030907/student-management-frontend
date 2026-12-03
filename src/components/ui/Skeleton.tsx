import { Card } from './Card'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-md bg-line/70 ${className}`}
    />
  )
}

export function StatCardSkeleton() {
  return (
    <Card aria-label="Loading metric" className="p-4 sm:p-5">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-8 w-32" />
      <Skeleton className="mt-3 h-3 w-36" />
    </Card>
  )
}

interface TableSkeletonProps {
  rows?: number
  columns?: number
}

export function TableSkeleton({ rows = 4, columns = 4 }: TableSkeletonProps) {
  return (
    <div
      aria-label="Loading table"
      className="space-y-4 p-4 sm:p-5"
      role="status"
    >
      <span className="sr-only">Loading table data</span>
      {Array.from({ length: rows }, (_, row) => (
        <div className="flex gap-4" key={row}>
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton
              className={`h-4 ${column === 0 ? 'w-40' : 'w-24'} flex-1`}
              key={column}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
