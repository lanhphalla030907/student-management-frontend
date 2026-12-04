import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { Alert, EmptyState } from '../../../components/ui/Feedback'
import { StatCardSkeleton } from '../../../components/ui/Skeleton'
import type {
  ParentAttendanceStatisticsResponse,
} from '../types'
import {
  buildParentStatisticsMetrics,
  isParentStatisticsEmpty,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

interface ParentAttendanceSummaryProps {
  childName: string | null
  statistics: ParentAttendanceStatisticsResponse | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
}

export function ParentAttendanceSummary({
  childName,
  statistics,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
}: ParentAttendanceSummaryProps) {
  const metrics = statistics ? buildParentStatisticsMetrics(statistics) : []

  return (
    <Card
      aria-label="Child attendance statistics"
      className="mb-6 p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">
            Attendance statistics
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {childName
              ? `Backend totals for ${childName} with the selected date range.`
              : 'Choose a child to load their attendance totals.'}
          </p>
        </div>
        {statistics ? (
          <Badge variant="neutral">
            {statistics.summary.total_records} records
          </Badge>
        ) : null}
      </div>

      {!childName ? (
        <EmptyState
          title="No child selected"
          description="Select one of your linked children above to view their attendance statistics."
        />
      ) : isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="statistics"
          childName={childName}
        />
      ) : statistics ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {metrics.map((metric) => (
              <div
                key={metric.key}
                className="rounded-card border border-line bg-canvas/50 p-3.5"
              >
                <Badge variant={metric.variant}>{metric.label}</Badge>
                <p className="mt-2.5 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs text-muted">{metric.detail}</p>
              </div>
            ))}
          </div>
          {isParentStatisticsEmpty(statistics) && (
            <Alert className="mt-3" tone="info">
              No attendance records match this child and the selected dates. A
              zero count means no record was found; it does not mark the child
              absent.
            </Alert>
          )}
        </>
      ) : (
        <EmptyState
          title="Statistics unavailable"
          description="Fix the date range to load attendance statistics."
        />
      )}
    </Card>
  )
}
