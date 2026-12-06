import { useMemo } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import type { AcademicTermOption, AcademicYearOption } from '../../academic-periods/types'
import type { CourseOffering } from '../../course-offerings/types'
import { useSubjectRanking } from '../hooks/useRankings'
import {
  buildRankFrequencyMap,
  formatAcademicPeriodLabel,
  formatRankingScore,
} from '../ranking-utils'
import type { SubjectRankingEntry } from '../types'
import {
  RankDisplay,
  RankingErrorPanel,
  RankingFilterOptions,
  RankingStatusBanner,
} from './RankingShared'

interface SubjectRankingSectionProps {
  academicYears: AcademicYearOption[]
  academicTerms: AcademicTermOption[]
  academicTermsError: string | null
  academicTermsLoading: boolean
  courseOfferings: CourseOffering[]
  courseOfferingsError: string | null
  courseOfferingsLoading: boolean
  selectedYearId: number | null
  selectedTermId: number | null
  selectedOfferingId: number | null
  includeCompleted: boolean
  page: number
  perPage: number
  onRetryAcademicTerms: () => void
  onRetryCourseOfferings: () => void
  onYearChange: (yearId: number | null) => void
  onTermChange: (termId: number | null) => void
  onOfferingChange: (offeringId: number | null) => void
  onIncludeCompletedChange: (checked: boolean) => void
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

export function SubjectRankingSection({
  academicYears,
  academicTerms,
  academicTermsError,
  academicTermsLoading,
  courseOfferings,
  courseOfferingsError,
  courseOfferingsLoading,
  selectedYearId,
  selectedTermId,
  selectedOfferingId,
  includeCompleted,
  page,
  perPage,
  onRetryAcademicTerms,
  onRetryCourseOfferings,
  onYearChange,
  onTermChange,
  onOfferingChange,
  onIncludeCompletedChange,
  onPageChange,
  onPerPageChange,
}: SubjectRankingSectionProps) {
  const filteredOfferings = useMemo(() => {
    return courseOfferings.filter((offering) => {
      if (selectedTermId === null) {
        return true
      }

      return offering.academic_term_id === selectedTermId
    })
  }, [courseOfferings, selectedTermId])

  const activeOfferingId =
    selectedOfferingId !== null &&
    filteredOfferings.some((offering) => offering.id === selectedOfferingId)
      ? selectedOfferingId
      : (filteredOfferings[0]?.id ?? null)

  const rankingQuery =
    selectedYearId !== null && activeOfferingId !== null
      ? {
          courseOfferingId: activeOfferingId,
          academicYearId: selectedYearId,
          academicTermId: selectedTermId,
          includeCompleted,
          page,
          perPage,
        }
      : null

  const { data, error, isLoading, retry } = useSubjectRanking(rankingQuery)

  const rows = useMemo(() => data?.data.rankings ?? [], [data])
  const rankCounts = useMemo(() => buildRankFrequencyMap(rows), [rows])

  const columns: TableColumn<SubjectRankingEntry>[] = [
    {
      key: 'rank',
      header: 'Rank',
      render: (entry) => <RankDisplay rank={entry.rank} rankCounts={rankCounts} />,
    },
    {
      key: 'student',
      header: 'Student',
      render: (entry) => (
        <div className="min-w-48">
          <p className="font-medium text-ink">{entry.student.name}</p>
          <p className="mt-0.5 text-xs text-muted">
            Student #{entry.student.id} · {entry.student.email}
          </p>
        </div>
      ),
    },
    {
      key: 'enrollment',
      header: 'Enrollment',
      render: (entry) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted tabular-nums">
            #{entry.enrollment_id}
          </span>
          <Badge dot={false} variant="neutral">
            {entry.enrollment_status}
          </Badge>
        </div>
      ),
    },
    {
      key: 'score',
      header: 'Final score',
      render: (entry) => (
        <span className="font-semibold text-ink tabular-nums">
          {formatRankingScore(entry.final_grade)}
        </span>
      ),
    },
    {
      key: 'completion',
      header: 'Completion status',
      render: (entry) => (
        <div className="space-y-1">
          <Badge variant={entry.is_complete ? 'success' : 'warning'}>
            {entry.is_complete ? 'Complete' : 'Incomplete'}
          </Badge>
          {!entry.is_complete && entry.missing_assessment_ids.length > 0 ? (
            <p className="text-xs text-muted">
              Missing assessments:{' '}
              {entry.missing_assessment_ids.map((id) => `#${id}`).join(', ')}
            </p>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FormField htmlFor="subject-rank-year" label="Academic year">
            <Select
              id="subject-rank-year"
              onChange={(event) => {
                const value = Number(event.target.value)
                onYearChange(Number.isInteger(value) && value > 0 ? value : null)
              }}
              value={selectedYearId ? String(selectedYearId) : ''}
            >
              {academicYears.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                  {year.is_current ? ' (Current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            helperText="Optional for legacy offerings without term linkage."
            htmlFor="subject-rank-term"
            label="Academic term"
          >
            <Select
              disabled={academicTermsLoading || academicTerms.length === 0}
              id="subject-rank-term"
              onChange={(event) => {
                const value = Number(event.target.value)
                onTermChange(Number.isInteger(value) && value > 0 ? value : null)
              }}
              value={selectedTermId ? String(selectedTermId) : ''}
            >
              <option value="">
                {academicTermsLoading ? 'Loading terms…' : 'All terms in year'}
              </option>
              {academicTerms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                  {term.is_current ? ' (Current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField htmlFor="subject-rank-offering" label="Course offering">
            <Select
              disabled={courseOfferingsLoading || filteredOfferings.length === 0}
              id="subject-rank-offering"
              onChange={(event) => {
                const value = Number(event.target.value)
                onOfferingChange(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
              }}
              value={activeOfferingId ? String(activeOfferingId) : ''}
            >
              {courseOfferingsLoading ? (
                <option value="">Loading course offerings…</option>
              ) : filteredOfferings.length === 0 ? (
                <option value="">No course offerings for selection</option>
              ) : (
                filteredOfferings.map((offering) => (
                  <option key={offering.id} value={offering.id}>
                    {offering.course.code ?? 'COURSE'} ·{' '}
                    {offering.course.title ?? `Offering #${offering.id}`} —{' '}
                    {offering.class_group.name ?? 'Class'}
                  </option>
                ))
              )}
            </Select>
          </FormField>
        </div>

        <RankingFilterOptions
          includeCompleted={includeCompleted}
          note="Competition ranking (ties share rank; incomplete students stay unranked)."
          onIncludeCompletedChange={onIncludeCompletedChange}
          onPerPageChange={onPerPageChange}
          perPage={perPage}
        />

        {academicTermsError ? (
          <Alert
            className="mt-4 flex flex-wrap items-center justify-between gap-2"
            tone="error"
          >
            <span>{academicTermsError}</span>
            <Button
              onClick={onRetryAcademicTerms}
              size="sm"
              type="button"
              variant="secondary"
            >
              Retry terms
            </Button>
          </Alert>
        ) : null}

        {courseOfferingsError ? (
          <Alert
            className="mt-4 flex flex-wrap items-center justify-between gap-2"
            tone="error"
          >
            <span>{courseOfferingsError}</span>
            <Button
              onClick={onRetryCourseOfferings}
              size="sm"
              type="button"
              variant="secondary"
            >
              Retry course offerings
            </Button>
          </Alert>
        ) : null}
      </Card>

      {!selectedYearId || activeOfferingId === null ? (
        <Card>
          <EmptyState
            description="Select an academic year and course offering to calculate subject rankings."
            title="Select a course offering"
          />
        </Card>
      ) : isLoading ? (
        <Card className="overflow-hidden">
          <TableSkeleton columns={5} rows={6} />
        </Card>
      ) : error ? (
        <RankingErrorPanel error={error} onRetry={retry} />
      ) : data ? (
        <Card className="overflow-hidden">
          <RankingStatusBanner
            extraMeta={
              <span className="rounded-control border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted tabular-nums">
                {data.pagination.total} ranked/listed students
              </span>
            }
            rankingStatus={data.data.ranking_status}
            subtitle={`${data.data.course_offering.course.code} · ${data.data.course_offering.class_group.name} (${data.data.course_offering.class_group.code}) · ${formatAcademicPeriodLabel(data.data.academic_period)}`}
            title={data.data.course_offering.course.title}
          />

          <DataTable
            caption="Subject student ranking"
            columns={columns}
            emptyDescription="No eligible enrollments were found for this course offering in the selected academic period."
            emptyTitle="No students to rank"
            getRowKey={(entry) => `${entry.student.id}-${entry.enrollment_id}`}
            rows={rows}
          />

          {data.pagination.total > 0 ? (
            <Pagination
              currentPage={data.pagination.current_page}
              label="Subject ranking pagination"
              lastPage={data.pagination.last_page}
              onPageChange={onPageChange}
              perPage={data.pagination.per_page}
              total={data.pagination.total}
            />
          ) : null}
        </Card>
      ) : null}
    </div>
  )
}
