import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { StatCardSkeleton } from '../../../components/ui/Skeleton'
import { buildStudentStatisticsMetrics } from '../attendance-utils'
import type { StudentAttendanceStatisticsResponse } from '../types'

interface StudentStatisticsProps {
  studentName: string | null
  statistics: StudentAttendanceStatisticsResponse | null
  isLoading: boolean
  error: string | null
  forbidden: boolean
  forbiddenMessage: string | null
  onRetry: () => void
}

export function StudentStatistics({
  studentName,
  statistics,
  isLoading,
  error,
  forbidden,
  forbiddenMessage,
  onRetry,
}: StudentStatisticsProps) {
  const metrics = statistics ? buildStudentStatisticsMetrics(statistics) : []

  return (
    <Card aria-label="Student attendance statistics" className="mb-6 p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">
            Attendance statistics
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            {studentName
              ? `Backend totals for ${studentName} with the selected filters.`
              : 'Choose a student to load their attendance totals.'}
          </p>
        </div>
        {statistics ? (
          <Badge variant="neutral">
            {statistics.summary.total_records} records
          </Badge>
        ) : null}
      </div>

      {!studentName ? (
        <EmptyState
          title="No student selected"
          description="Select a student above to view their attendance statistics."
        />
      ) : isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      ) : forbidden ? (
        <ErrorState
          title="Attendance statistics access denied"
          description={
            forbiddenMessage ||
            'You do not have permission to view statistics for this student.'
          }
          onRetry={onRetry}
        />
      ) : error ? (
        <ErrorState
          title="Attendance statistics could not be loaded"
          description={error}
          onRetry={onRetry}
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
          {statistics.summary.total_records === 0 && (
            <Alert className="mt-3" tone="info">
              No attendance records match this student and the selected
              filters. A zero count means no record was found; it does not mark
              the student absent.
            </Alert>
          )}
        </>
      ) : (
        <EmptyState
          title="Statistics unavailable"
          description="Fix the filter selection to load attendance statistics."
        />
      )}
    </Card>
  )
}
