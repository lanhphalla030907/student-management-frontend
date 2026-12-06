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
import type { AcademicTermOption, AcademicYearOption } from '../../academic-periods/types'
import type { ClassGroup } from '../../class-groups/types'
import { useClassGroupRanking } from '../hooks/useRankings'
import {
  buildRankFrequencyMap,
  formatAcademicPeriodLabel,
  formatRankingScore,
} from '../ranking-utils'
import type { ClassGroupRankingEntry } from '../types'
import {
  RankDisplay,
  RankingErrorPanel,
  RankingFilterOptions,
  RankingStatusBanner,
} from './RankingShared'

interface ClassSemesterRankingSectionProps {
  academicYears: AcademicYearOption[]
  academicTerms: AcademicTermOption[]
  academicTermsError: string | null
  academicTermsLoading: boolean
  classGroups: ClassGroup[]
  classGroupsError: string | null
  classGroupsLoading: boolean
  selectedYearId: number | null
  selectedTermId: number | null
  selectedClassGroupId: number | null
  includeCompleted: boolean
  page: number
  perPage: number
  onRetryAcademicTerms: () => void
  onRetryClassGroups: () => void
  onYearChange: (yearId: number | null) => void
  onTermChange: (termId: number | null) => void
  onClassGroupChange: (classGroupId: number | null) => void
  onIncludeCompletedChange: (checked: boolean) => void
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

export function ClassSemesterRankingSection({
  academicYears,
  academicTerms,
  academicTermsError,
  academicTermsLoading,
  classGroups,
  classGroupsError,
  classGroupsLoading,
  selectedYearId,
  selectedTermId,
  selectedClassGroupId,
  includeCompleted,
  page,
  perPage,
  onRetryAcademicTerms,
  onRetryClassGroups,
  onYearChange,
  onTermChange,
  onClassGroupChange,
  onIncludeCompletedChange,
  onPageChange,
  onPerPageChange,
}: ClassSemesterRankingSectionProps) {
  const [expandedStudentId, setExpandedStudentId] = useState<number | null>(null)

  const activeTermId =
    selectedTermId !== null &&
    academicTerms.some((term) => term.id === selectedTermId)
      ? selectedTermId
      : (academicTerms.find((term) => term.is_current)?.id ??
        academicTerms[0]?.id ??
        null)

  const activeClassGroupId =
    selectedClassGroupId !== null &&
    classGroups.some((group) => group.id === selectedClassGroupId)
      ? selectedClassGroupId
      : (classGroups[0]?.id ?? null)

  const rankingQuery =
    selectedYearId !== null &&
    activeTermId !== null &&
    activeClassGroupId !== null
      ? {
          classGroupId: activeClassGroupId,
          academicYearId: selectedYearId,
          academicTermId: activeTermId,
          includeCompleted,
          page,
          perPage,
        }
      : null

  const { data, error, isLoading, retry } = useClassGroupRanking(rankingQuery)

  const rows = useMemo(() => data?.data.rankings ?? [], [data])
  const rankCounts = useMemo(() => buildRankFrequencyMap(rows), [rows])
  const inspectedEntry =
    rows.find((entry) => entry.student.id === expandedStudentId) ?? null

  const columns: TableColumn<ClassGroupRankingEntry>[] = [
    {
      key: 'rank',
      header: 'Rank',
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
      header: 'Overall average',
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
      key: 'subjects',
      header: 'Subject performance',
      render: (entry) => (
        <div className="flex max-w-md flex-wrap gap-1.5">
          {entry.subjects.length === 0 ? (
            <span className="text-xs text-muted">No subject records</span>
          ) : (
            entry.subjects.map((subject) => (
              <span
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs tabular-nums ${
                  subject.is_complete
                    ? 'border-line bg-canvas text-ink'
                    : 'border-warning-100 bg-warning-50 text-warning-700'
                }`}
                key={subject.course_offering_id}
                title={`${subject.subject_name} (${subject.course_code})`}
              >
                <span className="font-medium">{subject.course_code}:</span>
                <span>{formatRankingScore(subject.final_grade)}</span>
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FormField htmlFor="class-rank-year" label="Academic year">
            <Select
              id="class-rank-year"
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

          <FormField htmlFor="class-rank-term" label="Academic term">
            <Select
              disabled={academicTermsLoading || academicTerms.length === 0}
              id="class-rank-term"
              onChange={(event) => {
                const value = Number(event.target.value)
                onTermChange(Number.isInteger(value) && value > 0 ? value : null)
              }}
              value={activeTermId ? String(activeTermId) : ''}
            >
              {academicTermsLoading ? (
                <option value="">Loading terms…</option>
              ) : academicTerms.length === 0 ? (
                <option value="">No terms in this academic year</option>
              ) : (
                academicTerms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                    {term.is_current ? ' (Current)' : ''}
                  </option>
                ))
              )}
            </Select>
          </FormField>

          <FormField htmlFor="class-rank-group" label="Class group">
            <Select
              disabled={classGroupsLoading || classGroups.length === 0}
              id="class-rank-group"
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
          note="Click any row to inspect full subject grades and missing assessments."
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

      {selectedYearId === null || activeTermId === null || activeClassGroupId === null ? (
        <Card>
          <EmptyState
            description="Class semester ranking requires an academic year, academic term, and class group."
            title="Select period and class group"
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
                  {data.data.required_subject_count} required subjects ·{' '}
                  {data.data.total_credits} credits
                </span>
                <span className="rounded-control border border-line bg-canvas px-2.5 py-1 text-xs font-medium text-muted tabular-nums">
                  {data.pagination.total} students
                </span>
              </>
            }
            rankingStatus={data.data.ranking_status}
            subtitle={`${data.data.class_group.code} · ${formatAcademicPeriodLabel(data.data.academic_period)}`}
            title={`${data.data.class_group.name} — Semester Ranking`}
          />

          {inspectedEntry ? (
            <div className="border-b border-line bg-primary-soft/40 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {inspectedEntry.student.name} — Subject Breakdown
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Student #{inspectedEntry.student.id} · Overall average:{' '}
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

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {inspectedEntry.subjects.map((subject) => (
                  <div
                    className="rounded-control border border-line bg-surface p-3"
                    key={subject.course_offering_id}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">
                          {subject.subject_name}
                        </p>
                        <p className="text-[11px] text-muted">
                          {subject.course_code} · {subject.credits} cr
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-ink tabular-nums">
                        {formatRankingScore(subject.final_grade)}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        dot={false}
                        variant={subject.is_complete ? 'success' : 'warning'}
                      >
                        {subject.is_complete ? 'Complete' : 'Incomplete'}
                      </Badge>
                      {!subject.is_complete &&
                      subject.missing_assessment_ids.length > 0 ? (
                        <span className="text-[11px] text-muted">
                          Missing:{' '}
                          {subject.missing_assessment_ids
                            .map((id) => `#${id}`)
                            .join(', ')}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <DataTable
            caption="Class semester ranking"
            columns={columns}
            emptyDescription="No eligible enrollments or required subjects were found for this class group and term."
            emptyTitle="No class ranking data"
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
              label="Class semester ranking pagination"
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
