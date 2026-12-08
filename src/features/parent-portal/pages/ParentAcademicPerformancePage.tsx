import { useCallback, useMemo, useState } from 'react'

import { Card } from '../../../components/ui/Card'
import { EmptyState, LoadingState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ParentAssessments } from '../components/ParentAssessments'
import { ParentChildSelector } from '../components/ParentChildSelector'
import { ParentCourseOfferings } from '../components/ParentCourseOfferings'
import { ParentErrorState } from '../components/ParentErrorState'
import { ParentFinalGrades } from '../components/ParentFinalGrades'
import { useParentAssessments } from '../hooks/useParentAssessments'
import { useParentChildren } from '../hooks/useParentChildren'
import { useParentCourseOfferings } from '../hooks/useParentCourseOfferings'
import { useParentGrades } from '../hooks/useParentGrades'
import type { ParentChild } from '../types'
import { resolveParentChildSelection } from '../utils'

export function ParentAcademicPerformancePage() {
  const childrenState = useParentChildren()
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)

  const selectedChild = useMemo(
    () =>
      resolveParentChildSelection(
        childrenState.children ?? [],
        selectedChildId,
      ),
    [childrenState.children, selectedChildId],
  )

  const queryEnabled = selectedChild !== null
  const selectedId = selectedChild?.id ?? null
  const childName = selectedChild?.name ?? null

  const courseOfferings = useParentCourseOfferings({
    selectedChildId: selectedId,
    enabled: queryEnabled,
  })
  const assessments = useParentAssessments({
    selectedChildId: selectedId,
    enabled: queryEnabled,
  })
  const grades = useParentGrades({
    selectedChildId: selectedId,
    enabled: queryEnabled,
  })

  const retryChildren = childrenState.retry
  const retryCourseOfferings = courseOfferings.retry
  const retryAssessments = assessments.retry
  const retryGrades = grades.retry

  const handleSelectChild = useCallback((child: ParentChild) => {
    setSelectedChildId(child.id)
  }, [])

  // A 404 means the child is no longer linked; refresh the linked children so
  // the selection can resolve to a valid child (or none).
  const handleRetryCourseOfferings = useCallback(() => {
    retryCourseOfferings()
    if (courseOfferings.errorKind === 'not-found') {
      retryChildren()
    }
  }, [courseOfferings.errorKind, retryChildren, retryCourseOfferings])

  const handleRetryAssessments = useCallback(() => {
    retryAssessments()
    if (assessments.errorKind === 'not-found') {
      retryChildren()
    }
  }, [assessments.errorKind, retryChildren, retryAssessments])

  const handleRetryGrades = useCallback(() => {
    retryGrades()
    if (grades.errorKind === 'not-found') {
      retryChildren()
    }
  }, [grades.errorKind, retryChildren, retryGrades])

  return (
    <>
      <PageHeader
        eyebrow="Parent portal"
        title="Academic performance"
        description="Review course offerings, assessment results, and final grades for your linked children."
      />

      {childrenState.isLoading ? (
        <Card className="mb-6">
          <LoadingState label="Loading your linked children…" />
        </Card>
      ) : childrenState.errorKind ? (
        <Card className="mb-6 p-5">
          <ParentErrorState
            kind={childrenState.errorKind}
            message={childrenState.errorMessage}
            onRetry={retryChildren}
            resource="children"
          />
        </Card>
      ) : childrenState.children && childrenState.children.length === 0 ? (
        <Card className="mb-6">
          <EmptyState
            title="No linked children"
            description="Your account is not linked to any student records yet. Contact the school office if you expect to see a child here."
          />
        </Card>
      ) : (
        <>
          <ParentChildSelector
            linkedChildren={childrenState.children ?? []}
            selectedChild={selectedChild}
            onSelect={handleSelectChild}
          />

          {!selectedChild ? (
            <Card className="border-dashed p-8">
              <EmptyState
                title="Select a child"
                description="Choose one of your linked children above to view their academic performance."
              />
            </Card>
          ) : (
            <>
              <ParentCourseOfferings
                childName={childName}
                offerings={courseOfferings.courseOfferings}
                isLoading={courseOfferings.isLoading}
                errorKind={courseOfferings.errorKind}
                errorMessage={courseOfferings.errorMessage}
                onRetry={handleRetryCourseOfferings}
              />

              <ParentAssessments
                childName={childName}
                assessments={assessments.assessments}
                isLoading={assessments.isLoading}
                errorKind={assessments.errorKind}
                errorMessage={assessments.errorMessage}
                onRetry={handleRetryAssessments}
              />

              <ParentFinalGrades
                childName={childName}
                grades={grades.grades?.data ?? null}
                isLoading={grades.isLoading}
                errorKind={grades.errorKind}
                errorMessage={grades.errorMessage}
                onRetry={handleRetryGrades}
              />
            </>
          )}
        </>
      )}
    </>
  )
}