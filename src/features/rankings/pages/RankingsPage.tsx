import { useSearchParams } from 'react-router'
import { Card } from '../../../components/ui/Card'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import {
  useAcademicYearTerms,
  useAcademicYears,
} from '../../academic-periods/hooks/useAcademicYears'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useCourseOfferings } from '../../course-offerings/hooks/useCourseOfferings'
import { AnnualRankingSection } from '../components/AnnualRankingSection'
import { ClassSemesterRankingSection } from '../components/ClassSemesterRankingSection'
import { SubjectRankingSection } from '../components/SubjectRankingSection'

type RankingTab = 'subject' | 'semester' | 'annual'

const rankingTabs: { id: RankingTab; label: string; description: string }[] = [
  {
    id: 'subject',
    label: 'Subject ranking',
    description: 'Course offering standings',
  },
  {
    id: 'semester',
    label: 'Class semester ranking',
    description: 'Term-wide class performance',
  },
  {
    id: 'annual',
    label: 'Annual ranking',
    description: 'Full academic year standing',
  },
]

function parseTab(value: string | null): RankingTab {
  if (value === 'semester' || value === 'annual') {
    return value
  }
  return 'subject'
}

function parsePositiveId(value: string | null): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function parsePositiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

export function RankingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const activeTab = parseTab(searchParams.get('tab'))
  const requestedYearId = parsePositiveId(searchParams.get('academic_year_id'))
  const requestedTermId = parsePositiveId(searchParams.get('academic_term_id'))
  const requestedOfferingId = parsePositiveId(
    searchParams.get('course_offering_id'),
  )
  const requestedClassGroupId = parsePositiveId(
    searchParams.get('class_group_id'),
  )
  const includeCompleted = searchParams.get('include_completed') === '1'
  const page = parsePositiveInt(searchParams.get('page'), 1)
  const perPage = Math.min(
    100,
    parsePositiveInt(searchParams.get('per_page'), 50),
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

  const courseOfferings = useCourseOfferings({
    academicYearId: activeYearId,
    enabled: activeYearId !== null && activeTab === 'subject',
    page: 1,
    perPage: 100,
  })
  const courseOfferingOptions = courseOfferings.data?.data ?? []

  const classGroups = useClassGroups({
    academicYearId: activeYearId,
    enabled: activeYearId !== null && activeTab !== 'subject',
    page: 1,
    perPage: 100,
  })
  const classGroupOptions = classGroups.data?.data ?? []

  function updateSearchParams(
    updates: Record<string, string | null>,
    resetPage = true,
  ): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === '') {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    if (resetPage && !Object.hasOwn(updates, 'page')) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Inspect live subject, semester class group, and annual student rankings computed by the grading and ranking service."
        eyebrow="Academic performance"
        title="Rankings & class performance"
      />

      <div
        aria-label="Ranking views"
        className="grid grid-cols-1 gap-2 rounded-card border border-line bg-surface p-1.5 sm:grid-cols-3"
        role="tablist"
      >
        {rankingTabs.map((tab) => {
          const isSelected = activeTab === tab.id
          return (
            <button
              aria-selected={isSelected}
              className={`rounded-control px-3.5 py-2.5 text-left transition-colors ${
                isSelected
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted hover:bg-canvas hover:text-ink'
              }`}
              key={tab.id}
              onClick={() => updateSearchParams({ tab: tab.id })}
              role="tab"
              type="button"
            >
              <p className="text-sm font-semibold">{tab.label}</p>
              <p className="mt-0.5 text-xs opacity-85">{tab.description}</p>
            </button>
          )
        })}
      </div>

      {academicYears.isLoading ? (
        <Card>
          <LoadingState label="Loading academic years…" />
        </Card>
      ) : academicYears.error ? (
        <Card>
          <ErrorState
            description={academicYears.error}
            onRetry={academicYears.retry}
            title="Academic years unavailable"
          />
        </Card>
      ) : academicYearOptions.length === 0 ? (
        <Card>
          <EmptyState
            description="No academic years are available for your account or assignments."
            title="No academic years available"
          />
        </Card>
      ) : activeTab === 'subject' ? (
        <SubjectRankingSection
          academicTerms={academicTermOptions}
          academicTermsError={academicTerms.error}
          academicTermsLoading={academicTerms.isLoading}
          academicYears={academicYearOptions}
          courseOfferings={courseOfferingOptions}
          courseOfferingsError={courseOfferings.error}
          courseOfferingsLoading={courseOfferings.isLoading}
          includeCompleted={includeCompleted}
          onIncludeCompletedChange={(checked) =>
            updateSearchParams({ include_completed: checked ? '1' : null })
          }
          onOfferingChange={(offeringId) =>
            updateSearchParams({
              course_offering_id: offeringId ? String(offeringId) : null,
            })
          }
          onPageChange={(nextPage) =>
            updateSearchParams({ page: String(nextPage) }, false)
          }
          onPerPageChange={(nextPerPage) =>
            updateSearchParams({ per_page: String(nextPerPage) })
          }
          onRetryAcademicTerms={academicTerms.retry}
          onRetryCourseOfferings={courseOfferings.retry}
          onTermChange={(termId) =>
            updateSearchParams({
              academic_term_id: termId ? String(termId) : null,
              course_offering_id: null,
            })
          }
          onYearChange={(yearId) =>
            updateSearchParams({
              academic_year_id: yearId ? String(yearId) : null,
              academic_term_id: null,
              course_offering_id: null,
            })
          }
          page={page}
          perPage={perPage}
          selectedOfferingId={requestedOfferingId}
          selectedTermId={requestedTermId}
          selectedYearId={activeYearId}
        />
      ) : activeTab === 'semester' ? (
        <ClassSemesterRankingSection
          academicTerms={academicTermOptions}
          academicTermsError={academicTerms.error}
          academicTermsLoading={academicTerms.isLoading}
          academicYears={academicYearOptions}
          classGroups={classGroupOptions}
          classGroupsError={classGroups.error}
          classGroupsLoading={classGroups.isLoading}
          includeCompleted={includeCompleted}
          onClassGroupChange={(classGroupId) =>
            updateSearchParams({
              class_group_id: classGroupId ? String(classGroupId) : null,
            })
          }
          onIncludeCompletedChange={(checked) =>
            updateSearchParams({ include_completed: checked ? '1' : null })
          }
          onPageChange={(nextPage) =>
            updateSearchParams({ page: String(nextPage) }, false)
          }
          onPerPageChange={(nextPerPage) =>
            updateSearchParams({ per_page: String(nextPerPage) })
          }
          onRetryAcademicTerms={academicTerms.retry}
          onRetryClassGroups={classGroups.retry}
          onTermChange={(termId) =>
            updateSearchParams({
              academic_term_id: termId ? String(termId) : null,
            })
          }
          onYearChange={(yearId) =>
            updateSearchParams({
              academic_year_id: yearId ? String(yearId) : null,
              academic_term_id: null,
            })
          }
          page={page}
          perPage={perPage}
          selectedClassGroupId={requestedClassGroupId}
          selectedTermId={requestedTermId}
          selectedYearId={activeYearId}
        />
      ) : (
        <AnnualRankingSection
          academicYears={academicYearOptions}
          classGroups={classGroupOptions}
          classGroupsError={classGroups.error}
          classGroupsLoading={classGroups.isLoading}
          includeCompleted={includeCompleted}
          onClassGroupChange={(classGroupId) =>
            updateSearchParams({
              class_group_id: classGroupId ? String(classGroupId) : null,
            })
          }
          onIncludeCompletedChange={(checked) =>
            updateSearchParams({ include_completed: checked ? '1' : null })
          }
          onPageChange={(nextPage) =>
            updateSearchParams({ page: String(nextPage) }, false)
          }
          onPerPageChange={(nextPerPage) =>
            updateSearchParams({ per_page: String(nextPerPage) })
          }
          onRetryClassGroups={classGroups.retry}
          onYearChange={(yearId) =>
            updateSearchParams({
              academic_year_id: yearId ? String(yearId) : null,
              academic_term_id: null,
            })
          }
          page={page}
          perPage={perPage}
          selectedClassGroupId={requestedClassGroupId}
          selectedYearId={activeYearId}
        />
      )}
    </div>
  )
}
