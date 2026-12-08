import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Select } from '../../../components/ui/Select'
import {
  useAcademicYearTerms,
  useAcademicYears,
} from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { HonorRollBoard } from '../components/HonorRollBoard'
import {
  selectHonorRollRecipients,
  type HonorRollTopN,
} from '../honor-roll-utils'
import {
  useAnnualClassGroupRanking,
  useClassGroupRanking,
} from '../hooks/useRankings'
import type {
  AnnualClassGroupRankingQuery,
  ClassGroupRankingQuery,
} from '../types'
import { useHonorRollStudentDetails } from '../hooks/useHonorRollPhotos'
import { generateHonorRollPDF } from '../hooks/honor-roll-pdf' // 

type HonorRollMode = 'annual' | 'semester'

const topNOptions: { value: HonorRollTopN; label: string }[] = [
  { value: 1, label: 'Top 1' },
  { value: 3, label: 'Top 3' },
  { value: 5, label: 'Top 5' },
]

function parsePositiveId(value: string | null): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function parseTopN(value: string | null): HonorRollTopN {
  const parsed = Number(value)
  if (parsed === 1 || parsed === 3 || parsed === 5) {
    return parsed
  }
  return 3
}

function parseMode(value: string | null): HonorRollMode {
  return value === 'semester' ? 'semester' : 'annual'
}

export function HonorRollPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const requestedYearId = parsePositiveId(searchParams.get('academic_year_id'))
  const requestedTermId = parsePositiveId(searchParams.get('academic_term_id'))
  const requestedClassGroupId = parsePositiveId(
    searchParams.get('class_group_id'),
  )
  const topN = parseTopN(searchParams.get('top_n'))
  const mode = parseMode(searchParams.get('mode'))
  const [printDate] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  )

  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const academicYearOptions = academicYears.data?.academic_years ?? []
  const selectedYear =
    academicYearOptions.find((year) => year.id === requestedYearId) ??
    academicYearOptions.find((year) => year.is_current) ??
    academicYearOptions[0] ??
    null
  const activeYearId = selectedYear?.id ?? null

  const academicTerms = useAcademicYearTerms(activeYearId)
  const academicTermOptions = academicTerms.data?.academic_terms ?? []

  const classGroups = useClassGroups({
    academicYearId: activeYearId,
    enabled: activeYearId !== null,
    page: 1,
    perPage: 100,
  })
  const classGroupOptions = classGroups.data?.data ?? []
  const selectedClassGroup =
    classGroupOptions.find((group) => group.id === requestedClassGroupId) ??
    classGroupOptions[0] ??
    null
  const activeClassGroupId = selectedClassGroup?.id ?? null

  const selectedTerm =
    academicTermOptions.find((term) => term.id === requestedTermId) ??
    academicTermOptions.find((term) => term.is_current) ??
    academicTermOptions[0] ??
    null

  const semesterQuery: ClassGroupRankingQuery | null =
    activeClassGroupId !== null &&
    activeYearId !== null &&
    selectedTerm !== null
      ? {
          classGroupId: activeClassGroupId,
          academicYearId: activeYearId,
          academicTermId: selectedTerm.id,
          page: 1,
          perPage: 100,
        }
      : null

  const annualQuery: AnnualClassGroupRankingQuery | null =
    activeClassGroupId !== null && activeYearId !== null
      ? {
          classGroupId: activeClassGroupId,
          academicYearId: activeYearId,
          page: 1,
          perPage: 100,
        }
      : null

  const semesterRanking = useClassGroupRanking(
    mode === 'semester' ? semesterQuery : null,
  )
  const annualRanking = useAnnualClassGroupRanking(
    mode === 'annual' ? annualQuery : null,
  )

  const ranking = mode === 'semester' ? semesterRanking : annualRanking
  const entries = useMemo(
    () =>
      mode === 'semester'
        ? (semesterRanking.data?.data.rankings ?? [])
        : (annualRanking.data?.data.rankings ?? []),
    [mode, semesterRanking.data, annualRanking.data],
  )
  const pagination = ranking.data?.pagination ?? null

  const selection = useMemo(
    () => selectHonorRollRecipients(entries, topN, pagination),
    [entries, topN, pagination],
  )

  const studentIds = useMemo(
    () => selection.recipients.map((recipient) => recipient.studentId),
    [selection.recipients],
  )
  const { details } = useHonorRollStudentDetails(studentIds)

  function updateSearchParams(
    updates: Record<string, string | null>,
  ): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    setSearchParams(next)
  }

  const academicPeriod = ranking.data?.data.academic_period
  const academicYearName =
    academicPeriod?.academic_year.name ?? selectedYear?.name ?? '—'
  const academicTermName =
    mode === 'semester'
      ? (academicPeriod?.academic_term?.name ??
        selectedTerm?.name ??
        null)
      : null
  const className =
    ranking.data?.data.class_group.name ?? selectedClassGroup?.name ?? '—'

  // 👈 Handle the PDF Download
  const handleDownloadPDF = async () => {
    await generateHonorRollPDF(
      selection.recipients,
      details,
      className,
      printDate,
      '/school-branding/atb-school-logo.png',
      '/school-branding/moeys-logo.png'
    )
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader
          actions={
            <Button
              disabled={selection.recipients.length === 0}
              onClick={handleDownloadPDF}
              variant="secondary"
            >
              {/* Download Icon */}
              <svg className="size-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </Button>
          }
          description="Recognize the top-performing students in each class with a polished academic award board."
          eyebrow="Academic performance"
          title="Honor Roll"
        />
      </div>

      <Card className="no-print p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink">Academic year</span>
            <Select
              onChange={(event) =>
                updateSearchParams({
                  academic_year_id: event.currentTarget.value || null,
                  academic_term_id: null,
                })
              }
              value={activeYearId ? String(activeYearId) : ''}
            >
              {academicYearOptions.map((year) => (
                <option key={year.id} value={year.id}>
                  {year.name}
                </option>
              ))}
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink">View</span>
            <Select
              onChange={(event) =>
                updateSearchParams({
                  mode: event.currentTarget.value,
                  academic_term_id: null,
                })
              }
              value={mode}
            >
              <option value="annual">Annual</option>
              <option value="semester">Semester</option>
            </Select>
          </label>

          {mode === 'semester' ? (
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-ink">Semester</span>
              <Select
                onChange={(event) =>
                  updateSearchParams({
                    academic_term_id: event.currentTarget.value || null,
                  })
                }
                value={selectedTerm ? String(selectedTerm.id) : ''}
              >
                {academicTermOptions.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </Select>
            </label>
          ) : null}

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink">Class group</span>
            <Select
              onChange={(event) =>
                updateSearchParams({
                  class_group_id: event.currentTarget.value || null,
                })
              }
              value={activeClassGroupId ? String(activeClassGroupId) : ''}
            >
              {classGroupOptions.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink">Recognition</span>
            <Select
              onChange={(event) =>
                updateSearchParams({
                  top_n: event.currentTarget.value,
                })
              }
              value={String(topN)}
            >
              {topNOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </label>
        </div>
      </Card>

      {academicYears.isLoading ? (
        <Card className="no-print">
          <LoadingState label="Loading academic years…" />
        </Card>
      ) : academicYears.error ? (
        <Card className="no-print">
          <ErrorState
            description={academicYears.error}
            onRetry={academicYears.retry}
            title="Academic years unavailable"
          />
        </Card>
      ) : academicYearOptions.length === 0 ? (
        <Card className="no-print">
          <EmptyState
            description="No academic years are available for your account or assignments."
            title="No academic years available"
          />
        </Card>
      ) : ranking.isLoading ? (
        <Card className="no-print">
          <LoadingState label="Loading class rankings…" />
        </Card>
      ) : ranking.error ? (
        <Card className="no-print">
          <ErrorState
            description={ranking.error.message}
            onRetry={ranking.retry}
            title={ranking.error.title}
          />
        </Card>
      ) : selection.recipients.length === 0 ? (
        <Card className="no-print">
          <EmptyState
            description="No complete, ranked students are available for this class and period."
            title="No honor roll recipients"
          />
        </Card>
      ) : (
        <>
          {selection.needsMoreData ? (
            <Alert className="no-print" tone="info">
              Additional students may share the cutoff rank. Showing all
              currently available recipients.
            </Alert>
          ) : null}
          {selection.hasTieAtCutoff ? (
            <Alert className="no-print" tone="warning">
              Tie at the cutoff rank — all tied students are included.
            </Alert>
          ) : null}
          <HonorRollBoard
            academicTermName={academicTermName}
            academicYearName={academicYearName}
            className={className}
            details={details}
            printDate={printDate}
            recipients={selection.recipients}
            topN={topN}
          />
        </>
      )}
    </div>
  )
}