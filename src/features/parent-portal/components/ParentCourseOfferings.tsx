import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import type { ParentCourseOffering } from '../types'
import {
  isParentCourseOfferingsEmpty,
  toParentCourseOfferingView,
  type ParentApiErrorKind,
  type ParentCourseOfferingView,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

function getEnrollmentVariant(
  status: string,
): 'success' | 'info' | 'neutral' {
  switch (status) {
    case 'enrolled':
      return 'success'
    case 'completed':
      return 'info'
    default:
      return 'neutral'
  }
}

function OfferingRow({ offering }: { offering: ParentCourseOfferingView }) {
  return (
    <li className="rounded-control border border-line bg-canvas/40 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{offering.courseTitle}</p>
          <p className="mt-0.5 text-xs text-muted">
            {offering.courseCode ?? 'No course code'}
          </p>
        </div>
        <Badge variant={getEnrollmentVariant(offering.enrollmentStatus)}>
          {offering.enrollmentStatus}
        </Badge>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Class group</dt>
          <dd className="font-medium text-ink">{offering.classGroup ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Academic year</dt>
          <dd className="font-medium text-ink">
            {offering.academicYear ?? '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Term</dt>
          <dd className="font-medium text-ink">{offering.term ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Enrolled</dt>
          <dd className="font-medium text-ink">{offering.enrolledAt ?? '—'}</dd>
        </div>
      </dl>
    </li>
  )
}

interface ParentCourseOfferingsProps {
  childName: string | null
  offerings: ParentCourseOffering[] | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
}

export function ParentCourseOfferings({
  childName,
  offerings,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
}: ParentCourseOfferingsProps) {
  return (
    <Card aria-label="Child course offerings" className="mb-6 p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-ink">Course offerings</h2>
        <p className="mt-0.5 text-xs text-muted">
          {childName
            ? `Courses ${childName} is enrolled in.`
            : 'Choose a child to load their course offerings.'}
        </p>
      </div>

      {!childName ? (
        <EmptyState
          title="No child selected"
          description="Select one of your linked children above to view their course offerings."
        />
      ) : isLoading ? (
        <TableSkeleton columns={4} rows={4} />
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="course-offerings"
          childName={childName}
        />
      ) : offerings && !isParentCourseOfferingsEmpty(offerings) ? (
        <ul className="space-y-3">
          {offerings.map((offering) => (
            <OfferingRow
              key={offering.enrollment_id}
              offering={toParentCourseOfferingView(offering)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No course offerings"
          description={
            childName
              ? `${childName} is not enrolled in any course offerings yet.`
              : 'Course offerings will appear once a child is enrolled.'
          }
        />
      )}
    </Card>
  )
}