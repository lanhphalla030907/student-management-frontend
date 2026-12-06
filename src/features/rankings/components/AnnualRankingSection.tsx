import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import type { AcademicYearOption } from '../../academic-periods/types'
import type { ClassGroup } from '../../class-groups/types'
import { useAnnualClassGroupRanking } from '../hooks/useRankings'
import {
  buildRankFrequencyMap,
  formatRankingScore,
} from '../ranking-utils'
import type { AnnualClassGroupRankingEntry } from '../types'
import {
  RankDisplay,
  RankingErrorPanel,
  RankingFilterOptions,
  RankingStatusBanner,
} from './RankingShared'

interface AnnualRankingSectionProps {
  academicYears: AcademicYearOption[]
  classGroups: ClassGroup[]
  classGroupsError: string | null
  classGroupsLoading: boolean
  selectedYearId: number | null
  selectedClassGroupId: number | null
  includeCompleted: boolean
  page: number
  perPage: number
  onRetryClassGroups: () => void
  onYearChange: (yearId: number | null) => void
  onClassGroupChange: (classGroupId: number | null) => void
  onIncludeCompletedChange: (checked: boolean) => void
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

export function AnnualRankingSection({
  academicYears,
  classGroups,
  classGroupsError,
  classGroupsLoading,
  selectedYearId,
  selectedClassGroupId,
  includeCompleted,
  page,
  perPage,
  onRetryClassGroups,
  onYearChange,
  onClassGroupChange,
  onIncludeCompletedChange,
  onPageChange,
  onPerPageChange,
}: AnnualRankingSectionProps) {
  const [expandedStudentId, setExpandedStudentId] = useState<number | null>(null)

  const activeClassGroupId =
    selectedClassGroupId !== null &&
    classGroups.some((group) => group.id === selectedClassGroupId)
      ? selectedClassGroupId
      : (classGroups[0]?.id ?? null)

  const rankingQuery =
    selectedYearId !== null && activeClassGroupId !== null
      ? {
          classGroupId: activeClassGroupId,
          academicYearId: selectedYearId,
          includeCompleted,
          page,
          perPage,
        }
      : null

  const { data, error, isLoading, retry } =
    useAnnualClassGroupRanking(rankingQuery)

  const rows = useMemo(() => data?.data.rankings ?? [], [data])
  const rankCounts = useMemo(() => buildRankFrequencyMap(rows), [rows])
  const inspectedEntry =
    rows.find((entry) => entry.student.id === expandedStudentId) ?? null

  const columns: TableColumn<AnnualClassGroupRankingEntry>[] = [
    {
      key: 'rank',
      header: 'Annual rank',
      render: (entry) => <RankDisplay rank={entry.rank} rankCounts={rankCounts} />,
    },
    {
      key: 'student',
      header: 'Student',
      render: (entry) => (
        <div className="min-w-44">
          <p className="font-medium text-ink">{entry.student.name}</p>
          <p className="mt-0.5 text-xs text-muted">
            Student #{entry.student.id} · {entry.student.email}
          </p>
        </div>
      ),
    },
    {
      key: 'overall',
      header: 'Annual average',
      render: (entry) => (
        <div>
          <p className="font-semibold text-ink tabular-nums">
            {formatRankingScore(entry.overall_average)}
          </p>
          <p className="mt-0.5 text-xs text-muted tabular-nums">
            {entry.total_credits} credits
          </p>
        </div>
      ),
    },
    {
      key: 'courses',
      header: 'Annual course grades',
      render: (entry) => (
        <div className="flex max-w-md flex-wrap gap-1.5">
          {entry.courses.length === 0 ? (
            <span className="text-xs text-muted">No annual course results</span>
          ) : (
            entry.courses.map((course) => (
              <span
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs tabular-nums ${
                  course.is_complete
                    ? 'border-line bg-canvas text-ink'
                    : 'border-warning-100 bg-warning-50 text-warning-700'
                }`}
                key={course.course_id}
                title={`${course.subject_name} (${course.course_code})`}
              >
                <span className="font-medium">{course.course_code}:</span>
                <span>{formatRankingScore(course.annual_course_grade)}</span>
              </span>
            ))
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (entry) => (
        <div className="space-y-1">
          <Badge variant={entry.is_complete ? 'success' : 'warning'}>
            {entry.is_complete ? 'Complete' : 'Incomplete'}
          </Badge>
          {!entry.enrollment_complete &&
          entry.missing_course_offering_ids.length > 0 ? (
            <p className="text-xs text-muted">
              Missing offerings:{' '}
              {entry.missing_course_offering_ids.map((id) => `#${id}`).join(', ')}
            </p>
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField htmlFor="annual-rank-year" label="Academic year">
            <Select
              id="annual-rank-year"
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

          <FormField htmlFor="annual-rank-group" label="Class group">
            <Select
              disabled={classGroupsLoading || classGroups.length === 0}
              id="annual-rank-group"
              onChange={(event) => {
                const value = Number(event.target.value)
                onClassGroupChange(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
              }}
              value={activeClassGroupId ? String(activeClassGroupId) : ''}
            >
              {classGroupsLoading ? (
                <option value="">Loading class groups…</option>
              ) : classGroups.length === 0 ? (
                <option value="">No class groups available</option>
              ) : (
                classGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.code})
                  </option>
                ))
              )}
            </Select>
          </FormField>
        </div>

        <RankingFilterOptions
          includeCompleted={includeCompleted}
          note="Click any row to inspect term-by-term course offering grades."
          onIncludeCompletedChange={onIncludeCompletedChange}
          onPerPageChange={onPerPageChange}
          perPage={perPage}
        />

        {classGroupsError ? (
          <Alert
            className="mt-4 flex flex-wrap items-center justify-between gap-2"
            tone="error"
          >
            <span>{classGroupsError}</span>
            <Button
              onClick={onRetryClassGroups}
              size="sm"
              type="button"
              variant="secondary"
            >
              Retry class groups
            </Button>
          </Alert>
        ) : null}
      </Card>

      {selectedYearId === null || activeClassGroupId === null ? (
        <Card>
          <EmptyState
            description="Annual class ranking requires an academic year and class group."
            title="Select academic year and class group"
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
              <>
                <span className="rounded-control border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted tabular-nums">
                  {data.data.required_course_count} courses ·{' '}
                  {data.data.required_course_offering_count} offerings ·{' '}
                  {data.data.total_credits} credits
                </span>
                <span className="rounded-control border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted tabular-nums">
                  {data.pagination.total} students
                </span>
              </>
            }
            rankingStatus={data.data.ranking_status}
            subtitle={`${data.data.class_group.code} · ${data.data.academic_period.academic_year.name} · Mode: ${data.data.ranking_mode}`}
            title={`${data.data.class_group.name} — Annual Ranking`}
          />

          {inspectedEntry ? (
            <div className="border-b border-line bg-primary-soft/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {inspectedEntry.student.name} — Annual Course Breakdown
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Student #{inspectedEntry.student.id} · Annual average:{' '}
                    {formatRankingScore(inspectedEntry.overall_average)} · Rank:{' '}
                    {inspectedEntry.rank === null
                      ? 'Unranked (incomplete)'
                      : `#${inspectedEntry.rank}`}
                  </p>
                </div>
                <Button
                  onClick={() => setExpandedStudentId(null)}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  Close breakdown
                </Button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                {inspectedEntry.courses.map((course) => (
                  <div
                    className="rounded-control border border-line bg-surface p-3.5"
                    key={course.course_id}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-ink">
                          {course.subject_name} ({course.course_code})
                        </p>
                        <p className="text-[11px] text-muted">
                          {course.credits} credits
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-ink tabular-nums">
                          {formatRankingScore(course.annual_course_grade)}
                        </p>
                        <Badge
                          dot={false}
                          variant={course.is_complete ? 'success' : 'warning'}
                        >
                          {course.is_complete ? 'Complete' : 'Incomplete'}
                        </Badge>
                      </div>
                    </div>

                    {course.offerings.length > 0 ? (
                      <div className="mt-2.5 space-y-1.5 border-t border-line pt-2">
                        {course.offerings.map((offering) => (
                          <div
                            className="flex flex-wrap items-center justify-between gap-2 text-xs"
                            key={offering.course_offering_id}
                          >
                            <span className="text-muted">
                              {offering.academic_term?.name ??
                                `Offering #${offering.course_offering_id}`}{' '}
                              ({offering.status})
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-ink tabular-nums">
                                {formatRankingScore(offering.final_grade)}
                              </span>
                              {!offering.is_complete &&
                              offering.missing_assessment_ids.length > 0 ? (
                                <span className="text-[11px] text-warning-700">
                                  Missing:{' '}
                                  {offering.missing_assessment_ids
                                    .map((id) => `#${id}`)
                                    .join(', ')}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <DataTable
            caption="Annual class ranking"
            columns={columns}
            emptyDescription="No eligible annual enrollments or required courses were found for this class group and academic year."
            emptyTitle="No annual ranking data"
            getRowKey={(entry) => entry.student.id}
            onRowClick={(entry) =>
              setExpandedStudentId((current) =>
                current === entry.student.id ? null : entry.student.id,
              )
            }
            rowClassName={(entry) =>
              entry.student.id === expandedStudentId ? 'bg-primary-soft/40' : ''
            }
            rows={rows}
          />

          {data.pagination.total > 0 ? (
            <Pagination
              currentPage={data.pagination.current_page}
              label="Annual class ranking pagination"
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
