import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/Feedback'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import type { ParentAssessment } from '../types'
import {
  formatAssessmentType,
  isParentAssessmentsEmpty,
  toParentScoreDisplay,
  type ParentApiErrorKind,
} from '../utils'
import { ParentErrorState } from './ParentErrorState'

function AssessmentRow({ assessment }: { assessment: ParentAssessment }) {
  const score = toParentScoreDisplay(assessment.score);
  const detail = assessment.assessment;

  return (
    <li className="rounded-control border border-line bg-canvas/40 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{detail.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {assessment.course?.title ?? 'Course unavailable'}
            {assessment.course?.code ? ` · ${assessment.course.code}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="neutral">{formatAssessmentType(detail.type)}</Badge>
          {detail.is_automatic ? (
            <Badge variant="info">
              {detail.automatic_source === 'attendance'
                ? 'From attendance'
                : 'Automatic'}
            </Badge>
          ) : null}
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted">Weight</dt>
          <dd className="font-medium text-ink">{detail.weight}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Score</dt>
          <dd
            className={
              score.isMissing
                ? 'font-medium text-muted'
                : 'font-semibold text-ink tabular-nums'
            }
          >
            {score.value}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Max score</dt>
          <dd className="font-medium text-ink">{detail.max_score}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Result</dt>
          <dd>
            <Badge variant={score.variant}>{score.label}</Badge>
          </dd>
        </div>
      </dl>
    </li>
  )
}

interface ParentAssessmentsProps {
  childName: string | null
  assessments: ParentAssessment[] | null
  isLoading: boolean
  errorKind: ParentApiErrorKind | null
  errorMessage: string | null
  onRetry: () => void
}

export function ParentAssessments({
  childName,
  assessments,
  isLoading,
  errorKind,
  errorMessage,
  onRetry,
}: ParentAssessmentsProps) {
  return (
    <Card aria-label="Child assessment results" className="mb-6 p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-ink">Assessment results</h2>
        <p className="mt-0.5 text-xs text-muted">
          {childName
            ? `Assessment scores recorded for ${childName}.`
            : 'Choose a child to load their assessment results.'}
        </p>
      </div>

      {!childName ? (
        <EmptyState
          title="No child selected"
          description="Select one of your linked children above to view their assessment results."
        />
      ) : isLoading ? (
        <TableSkeleton columns={4} rows={5} />
      ) : errorKind ? (
        <ParentErrorState
          kind={errorKind}
          message={errorMessage}
          onRetry={onRetry}
          resource="assessments"
          childName={childName}
        />
      ) : assessments && !isParentAssessmentsEmpty(assessments) ? (
        <ul className="space-y-3">
          {assessments.map((assessment) => (
            <AssessmentRow
              assessment={assessment}
              key={`${assessment.course_offering_id}-${assessment.assessment.id}`}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No assessment results"
          description={
            childName
              ? `No assessments have been recorded for ${childName} yet.`
              : 'Assessment results will appear once a child has assessments.'
          }
        />
      )}
    </Card>
  )
}