import { useCallback, useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import {
  Alert,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { ParentAttendanceHistoryTable } from '../components/ParentAttendanceHistoryTable'
import { ParentAttendanceSummary } from '../components/ParentAttendanceSummary'
import { ParentChildSelector } from '../components/ParentChildSelector'
import { ParentErrorState } from '../components/ParentErrorState'
import { useParentAttendanceHistory } from '../hooks/useParentAttendanceHistory'
import { useParentAttendanceStatistics } from '../hooks/useParentAttendanceStatistics'
import { useParentChildren } from '../hooks/useParentChildren'
import type { ParentAttendanceFilterState, ParentChild } from '../types'
import {
  EMPTY_PARENT_ATTENDANCE_FILTERS,
  PARENT_ATTENDANCE_STATUS_OPTIONS,
  getParentHistoryTotal,
  isParentDateRangeInvalid,
  resolveParentChildSelection,
} from '../utils'

export function ParentAttendancePage() {
  const childrenState = useParentChildren()
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)
  const [filters, setFilters] = useState<ParentAttendanceFilterState>(
    EMPTY_PARENT_ATTENDANCE_FILTERS,
  )

  const selectedChild = useMemo(
    () =>
      resolveParentChildSelection(
        childrenState.children ?? [],
        selectedChildId,
      ),
    [childrenState.children, selectedChildId],
  )

  const hasInvalidDateRange = isParentDateRangeInvalid(filters)
  const queryEnabled = selectedChild !== null && !hasInvalidDateRange

  const history = useParentAttendanceHistory({
    selectedChildId: selectedChild?.id ?? null,
    filters,
    enabled: queryEnabled,
  })
  const statistics = useParentAttendanceStatistics({
    selectedChildId: selectedChild?.id ?? null,
    filters,
    enabled: queryEnabled,
  })

  const setHistoryPage = history.setPage
  const retryHistory = history.retry
  const retryStatistics = statistics.retry
  const retryChildren = childrenState.retry

  const handleSelectChild = useCallback(
    (child: ParentChild) => {
      setSelectedChildId(child.id)
      setHistoryPage(1)
    },
    [setHistoryPage],
  )

  const updateFilter = useCallback(
    (key: keyof ParentAttendanceFilterState, value: string) => {
      setFilters((current) => ({ ...current, [key]: value }))
      setHistoryPage(1)
    },
    [setHistoryPage],
  )

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_PARENT_ATTENDANCE_FILTERS)
    setHistoryPage(1)
  }, [setHistoryPage])

  const handleRetryHistory = useCallback(() => {
    retryHistory()
    if (history.errorKind === 'not-found') {
      retryChildren()
    }
  }, [history.errorKind, retryChildren, retryHistory])

  const handleRetryStatistics = useCallback(() => {
    retryStatistics()
    if (statistics.errorKind === 'not-found') {
      retryChildren()
    }
  }, [retryChildren, retryStatistics, statistics.errorKind])

  const hasFilters = Boolean(filters.from || filters.to || filters.status)

  return (
    <>
      <PageHeader
        eyebrow="Parent portal"
        title="Attendance"
        description="Review attendance statistics and daily history for your linked children."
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
      ) : childrenState.children &&
        childrenState.children.length === 0 ? (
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
                description="Choose one of your linked children above to view their attendance statistics and history."
              />
            </Card>
          ) : (
            <>
              <Card className="mb-6 p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-ink">Filters</h2>
                    <p className="mt-0.5 text-xs text-muted">
                      The date range applies to statistics and history. Status
                      applies to history records only.
                    </p>
                  </div>
                  {hasFilters && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <FormField
                    label="From date"
                    htmlFor="parent-attendance-from"
                  >
                    <Input
                      id="parent-attendance-from"
                      type="date"
                      value={filters.from}
                      onChange={(event) =>
                        updateFilter('from', event.currentTarget.value)
                      }
                    />
                  </FormField>
                  <FormField label="To date" htmlFor="parent-attendance-to">
                    <Input
                      id="parent-attendance-to"
                      type="date"
                      invalid={hasInvalidDateRange}
                      value={filters.to}
                      onChange={(event) =>
                        updateFilter('to', event.currentTarget.value)
                      }
                    />
                  </FormField>
                  <FormField
                    label="Status"
                    htmlFor="parent-attendance-status"
                    helperText="History only. Statistics always include every status."
                  >
                    <Select
                      id="parent-attendance-status"
                      value={filters.status}
                      onChange={(event) =>
                        updateFilter('status', event.currentTarget.value)
                      }
                    >
                      <option value="">All statuses</option>
                      {PARENT_ATTENDANCE_STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>

                {hasInvalidDateRange && (
                  <Alert className="mt-4" tone="warning">
                    The “To” date must be on or after the “From” date.
                  </Alert>
                )}
              </Card>

              <ParentAttendanceSummary
                childName={selectedChild.name}
                statistics={statistics.statistics}
                isLoading={statistics.isLoading}
                errorKind={statistics.errorKind}
                errorMessage={statistics.errorMessage}
                onRetry={handleRetryStatistics}
              />

              <Card
                aria-label="Child attendance history"
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-2 border-b border-line/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Attendance history
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      Records for {selectedChild.name}, newest first.
                    </p>
                  </div>
                  {history.history ? (
                    <Badge variant="neutral">
                      {getParentHistoryTotal(history.history)} records
                    </Badge>
                  ) : null}
                </div>

                {hasInvalidDateRange ? (
                  <EmptyState
                    title="Date range needs attention"
                    description="Fix the date range above to load attendance history."
                  />
                ) : history.isLoading ? (
                  <TableSkeleton columns={5} rows={6} />
                ) : history.errorKind ? (
                  <div className="p-5">
                    <ParentErrorState
                      kind={history.errorKind}
                      message={history.errorMessage}
                      onRetry={handleRetryHistory}
                      resource="history"
                      childName={selectedChild.name}
                    />
                  </div>
                ) : history.history ? (
                  <ParentAttendanceHistoryTable
                    attendances={history.history.attendances}
                    pagination={history.history.pagination}
                    onPageChange={history.setPage}
                  />
                ) : (
                  <ErrorState
                    title="Attendance history is unavailable"
                    description="Adjust the filters to load attendance history."
                    onRetry={handleRetryHistory}
                  />
                )}
              </Card>
            </>
          )}
        </>
      )}
    </>
  )
}
