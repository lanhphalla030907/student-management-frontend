import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { Alert, EmptyState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import type { ParentFinalGrade } from '../types'
import {
  toParentGradeDisplay,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

function GradeRow({ grade }: { grade: ParentFinalGrade }) {
  const display = toParentGradeDisplay(grade);
  const offering = grade.course_offering;

  return (
    <li className="rounded-control border border-line bg-canvas/40 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{offering.course.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {offering.course.code ? `${offering.course.code} · ` : ''}
            {offering.class_group.name} · {offering.academic_year ?? '—'} ·{' '}
            {offering.term ?? '—'}
          </p>
        </div>
        <Badge variant={display.variant}>{display.label}</Badge>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-muted">Final grade</p>
          <p
            className={[
              'text-2xl font-semibold tracking-tight tabular-nums',
              display.isComplete ? 'text-ink' : 'text-muted',
            ].join(' ')}
          >
            {display.value}
          </p>
        </div>
        <p className="text-right text-xs text-muted">{display.detail}</p>
      </div>
    </li>
  )
}

interface ParentFinalGradesProps {
  childName: string | null
  grades: ParentFinalGrade[] | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
}

export function ParentFinalGrades({
  childName,
  grades,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
}: ParentFinalGradesProps) {
  const hasIncomplete = grades?.some((grade) => !grade.is_complete) ?? false;

  return (
    <Card aria-label="Child final grades" className="p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-ink">Final grades</h2>
        <p className="mt-0.5 text-xs text-muted">
          {childName
            ? `Final results calculated for ${childName}.`
            : 'Choose a child to load their final grades.'}
        </p>
      </div>

      {!childName ? (
        <EmptyState
          title="No child selected"
          description="Select one of your linked children above to view their final grades."
        />
      ) : isLoading ? (
        <TableSkeleton columns={3} rows={4} />
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="grades"
          childName={childName}
        />
      ) : grades && grades.length > 0 ? (
        <>
          <ul className="space-y-3">
            {grades.map((grade) => (
              <GradeRow grade={grade} key={grade.course_offering.id} />
            ))}
          </ul>
          {hasIncomplete && (
            <Alert className="mt-3" tone="warning">
              An incomplete result means not every assessment has a recorded
              score yet. It is not a zero and is never shown as one.
            </Alert>
          )}
        </>
      ) : (
        <EmptyState
          title="No final grades"
          description={
            childName
              ? `No final grades are available for ${childName} yet.`
              : 'Final grades will appear once a child has enrolled offerings.'
          }
        />
      )}
    </Card>
  )
}