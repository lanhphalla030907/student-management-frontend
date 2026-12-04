import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/Feedback'
import { Skeleton } from '../../../components/ui/Skeleton'

interface ChartCardProps {
  title: string
  scope: string
  children: ReactNode
  className?: string
  isLoading?: boolean
  empty?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

function ChartContentSkeleton() {
  return (
    <div
      aria-label="Loading chart"
      className="space-y-3 p-4 sm:p-5"
      role="status"
    >
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-48 w-full" />
      <div className="flex gap-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  )
}

export function ChartCard({
  title,
  scope,
  children,
  className = '',
  isLoading = false,
  empty = false,
  emptyTitle = 'No data yet',
  emptyDescription = 'Data will appear here once it is available.',
}: ChartCardProps) {
  return (
    <Card className={className}>
      <div className="border-b border-line p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-muted">{scope}</p>
      </div>

      {isLoading ? (
        <ChartContentSkeleton />
      ) : empty ? (
        <EmptyState description={emptyDescription} title={emptyTitle} />
      ) : (
        <div className="p-4 sm:p-5">{children}</div>
      )}
    </Card>
  )
}
