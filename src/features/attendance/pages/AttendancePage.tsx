import { useMemo, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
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
import { StatCardSkeleton, TableSkeleton } from '../../../components/ui/Skeleton'
import { ForbiddenPage } from '../../auth/pages/AccessPages'
import {
  buildDailySummaryMetrics,
  getRosterHeaderBadges,
  isDailySummaryEmpty,
  resolveNextStatus,
} from '../attendance-utils'
import { MonthlyAttendanceReport } from '../components/MonthlyAttendanceReport'
import { StudentHistoryView } from '../components/StudentHistoryView'
import { useAttendance } from '../hooks/useAttendance'
import { useMonthlyAttendance } from '../hooks/useMonthlyAttendance'
import type {
  AttendanceDraft,
  AttendanceRosterItem,
  AttendanceStatus,
} from '../types'

const attendanceStatuses: {
  value: AttendanceStatus
  label: string
  short: string
}[] = [
  { value: 'present', label: 'Present', short: 'P' },
  { value: 'absent', label: 'Absent', short: 'A' },
  { value: 'late', label: 'Late', short: 'L' },
  { value: 'excused', label: 'Excused', short: 'E' },
]

function getAttendanceVariant(
  status: AttendanceStatus,
): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case 'present':
      return 'success'
    case 'absent':
      return 'danger'
    case 'late':
      return 'warning'
    case 'excused':
      return 'info'
  }
}

/* ---------- Presentational helpers ---------- */

function getExistingDraft(
  item: AttendanceRosterItem,
  edits: Record<number, AttendanceDraft>,
): AttendanceDraft {
  if (!item.attendance) {
    return { status: '', note: '' }
  }

  return edits[item.attendance.id] ?? {
    status: item.attendance.status,
    note: item.attendance.note ?? '',
  }
}

function StatusPill({ status }: { status: AttendanceStatus }) {
  const meta = attendanceStatuses.find((s) => s.value === status)
  return (
    <Badge className="capitalize" variant={getAttendanceVariant(status)}>
      {meta?.label ?? status}
    </Badge>
  )
}

function QuickStatusPicker({
  studentName,
  value,
  disabled,
  allowClear = true,
  onChange,
}: {
  studentName: string
  value: AttendanceStatus | ''
  disabled?: boolean
  allowClear?: boolean
  onChange: (next: AttendanceStatus | '') => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={`Attendance status for ${studentName}`}
      className="inline-flex rounded-lg border border-line/60 bg-surface p-0.5"
    >
      {attendanceStatuses.map((status) => {
        const selected = value === status.value
        return (
          <button
            key={status.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            title={status.label}
            onClick={() =>
              onChange(resolveNextStatus(value, status.value, allowClear))
            }
            className={[
              'min-w-9 rounded-md px-2.5 py-1 text-xs font-semibold transition',
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1',
              selected
                ? 'bg-ink text-surface shadow-sm'
                : 'text-muted hover:bg-ink/5 hover:text-ink',
              disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            ].join(' ')}
          >
            {status.short}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Filter summary chip (step 1 result) ---------- */

function FilterSummary({
  groupName,
  groupCode,
  date,
  onReset,
}: {
  groupName: string
  groupCode: string
  date: string
  onReset: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line/60 bg-ink/[0.02] px-3 py-2 text-sm">
      <span className="flex items-center gap-2 text-ink">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          className="h-4 w-4 text-muted"
        >
          <path
            d="M3 6h14M6 10h8M8 14h4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <strong>{groupName}</strong>
        <span className="text-muted">({groupCode})</span>
      </span>
      <span className="h-4 w-px bg-line/60" aria-hidden />
      <span className="flex items-center gap-2 text-ink">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          className="h-4 w-4 text-muted"
        >
          <rect
            x="3"
            y="4.5"
            width="14"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M3 8.5h14M7 3v3M13 3v3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <strong>{date}</strong>
      </span>
      <button
        type="button"
        onClick={onReset}
        className="ml-auto rounded-md px-2 py-1 text-xs font-semibold text-muted hover:bg-ink/5 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1"
      >
        Change
      </button>
    </div>
  )
}

/* ---------- Page ---------- */

export function AttendancePage() {
  const [activeView, setActiveView] = useState<'daily' | 'monthly' | 'student'>(
    'daily',
  )
  const attendance = useAttendance({ dailyEnabled: activeView === 'daily' })
  const monthly = useMonthlyAttendance({
    selectedClassGroupId: attendance.selectedClassGroupId,
    enabled: activeView === 'monthly',
  })
  const selectedGroup = attendance.selectedClassGroup
  const isInactiveGroup = Boolean(
    selectedGroup && !attendance.isSelectedClassGroupActive,
  )
  const roster = attendance.roster
  const dailySummary = attendance.dailySummary
  const summaryMetrics = useMemo(
    () => (dailySummary ? buildDailySummaryMetrics(dailySummary) : []),
    [dailySummary],
  )
  const isSummaryEmpty = dailySummary ? isDailySummaryEmpty(dailySummary) : false
  const rosterHeaderBadges = useMemo(
    () =>
      getRosterHeaderBadges({
        dailySummary,
        isLoadingSummary: attendance.isLoadingSummary,
        isInactiveGroup,
      }),
    [dailySummary, attendance.isLoadingSummary, isInactiveGroup],
  )

  // The table only renders once BOTH filters are valid
  const hasContext = Boolean(
    attendance.selectedClassGroupId && attendance.attendanceDate,
  )

  const pagePendingCount = useMemo(() => {
    const students = roster?.students ?? []
    let pending = 0

    for (const item of students) {
      if (!item.attendance && !attendance.drafts[item.student.id]?.status) {
        pending += 1
      }
    }

    return pending
  }, [roster?.students, attendance.drafts])

  if (attendance.classGroupsForbidden && activeView !== 'student') {
    return <ForbiddenPage />
  }

  const markAllPresent = () => {
    if (!roster || isInactiveGroup) return
    for (const item of roster.students) {
      if (item.attendance) continue
      attendance.setStudentStatus(item.student.id, 'present')
    }
  }

  const columns: TableColumn<AttendanceRosterItem>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (item) => (
        <div className="flex items-center gap-3">
          <div
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/5 text-sm font-bold text-ink"
          >
            {item.student.name
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">
              {item.student.name}
            </p>
            <p className="truncate text-xs text-muted">
              {item.student.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'attendance',
      header: 'Status',
      render: (item) => {
        if (isInactiveGroup) {
          return item.attendance ? (
            <StatusPill status={item.attendance.status} />
          ) : (
            <span className="text-xs text-muted">Not recorded</span>
          )
        }

        if (item.attendance) {
          const savedAttendance = item.attendance
          const draft = getExistingDraft(item, attendance.editDrafts)

          return (
            <div className="space-y-1.5">
              <QuickStatusPicker
                studentName={item.student.name}
                value={draft.status}
                disabled={attendance.isSaving}
                allowClear={false}
                onChange={(next) => {
                  if (next) {
                    attendance.setExistingStatus(savedAttendance.id, next)
                  }
                }}
              />
              <div className="flex items-center gap-2 text-xs text-muted">
                <StatusPill status={savedAttendance.status} />
                <span>
                  {draft.status === item.attendance.status
                    ? 'Saved'
                    : 'Unsaved change'}
                </span>
              </div>
            </div>
          )
        }
        return (
          <QuickStatusPicker
            studentName={item.student.name}
            value={attendance.drafts[item.student.id]?.status ?? ''}
            disabled={attendance.isSaving}
            onChange={(next) =>
              attendance.setStudentStatus(item.student.id, next)
            }
          />
        )
      },
    },
    {
      key: 'note',
      header: 'Note',
      render: (item) => {
        if (isInactiveGroup) {
          return (
            <span className="text-sm text-muted">
              {item.attendance?.note?.trim() ? item.attendance.note : '—'}
            </span>
          )
        }

        if (item.attendance) {
          const savedAttendance = item.attendance
          const draft = getExistingDraft(item, attendance.editDrafts)
          const hasChanges =
            draft.status !== savedAttendance.status
            || draft.note.trim() !== (savedAttendance.note ?? '')

          return (
            <div className="flex items-center gap-2">
              <Input
                aria-label={`Attendance note for ${item.student.name}`}
                className="min-w-0"
                value={draft.note}
                placeholder="—"
                disabled={attendance.isSaving}
                onChange={(event) =>
                  attendance.setExistingNote(
                    savedAttendance.id,
                    event.currentTarget.value,
                  )
                }
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={!hasChanges || attendance.isSaving}
                onClick={() => void attendance.saveExistingRecord(item)}
              >
                Update
              </Button>
            </div>
          )
        }
        return (
          <Input
            aria-label={`Optional attendance note for ${item.student.name}`}
            value={attendance.drafts[item.student.id]?.note ?? ''}
            placeholder="Add a note…"
            disabled={attendance.isSaving}
            onChange={(event) =>
              attendance.setStudentNote(
                item.student.id,
                event.currentTarget.value,
              )
            }
          />
        )
      },
    },
  ]

  const canBulkPresent =
    !isInactiveGroup && !attendance.isSaving && pagePendingCount > 0 && !!roster

  return (
    <>
      <PageHeader
        eyebrow="Teacher workspace"
        title="Student attendance"
        description={
          activeView === 'daily'
            ? 'Pick a class group and date, then record attendance for that day.'
            : activeView === 'monthly'
              ? 'Review monthly attendance totals and daily breakdowns by class group.'
              : 'Search for a student to review their attendance statistics and history.'
        }
        actions={
          <div
            role="tablist"
            aria-label="Attendance views"
            className="inline-flex rounded-lg border border-line bg-surface p-1"
          >
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === 'daily'}
              size="sm"
              variant={activeView === 'daily' ? 'primary' : 'ghost'}
              disabled={attendance.isSaving}
              onClick={() => setActiveView('daily')}
            >
              Daily attendance
            </Button>
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === 'monthly'}
              size="sm"
              variant={activeView === 'monthly' ? 'primary' : 'ghost'}
              disabled={attendance.isSaving}
              onClick={() => setActiveView('monthly')}
            >
              Monthly report
            </Button>
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === 'student'}
              size="sm"
              variant={activeView === 'student' ? 'primary' : 'ghost'}
              disabled={attendance.isSaving}
              onClick={() => setActiveView('student')}
            >
              Student history
            </Button>
          </div>
        }
      />

      {activeView === 'monthly' ? (
        <MonthlyAttendanceReport
          classGroups={attendance.classGroups}
          isLoadingClassGroups={attendance.isLoadingClassGroups}
          classGroupsError={attendance.classGroupsError}
          retryClassGroups={attendance.retryClassGroups}
          selectedClassGroupId={attendance.selectedClassGroupId}
          onSelectClassGroup={attendance.selectClassGroup}
          monthly={monthly}
        />
      ) : activeView === 'student' ? (
        <StudentHistoryView />
      ) : (
        <>
          {/* =========================================================
              STEP 1 — Context / filters (always visible, on top)
              ========================================================= */}
      <Card className="mb-6 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
          >
            1
          </span>
          <div>
            <h2 className="text-sm font-bold text-ink">
              Choose class &amp; date
            </h2>
            <p className="text-xs text-muted">
              The roster below updates to match this selection.
            </p>
          </div>
        </div>

        {attendance.isLoadingClassGroups ? (
          <LoadingState label="Loading assigned class groups…" />
        ) : attendance.classGroupsError ? (
          <ErrorState
            title="Class groups could not be loaded"
            description={attendance.classGroupsError}
            onRetry={attendance.retryClassGroups}
          />
        ) : attendance.classGroups?.length === 0 ? (
          <EmptyState
            title="No assigned class groups"
            description="You do not have a class group available for attendance."
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Class group" htmlFor="attendance-class-group">
                <Select
                  id="attendance-class-group"
                  value={attendance.selectedClassGroupId}
                  disabled={attendance.isSaving}
                  onChange={(event) =>
                    attendance.selectClassGroup(event.currentTarget.value)
                  }
                >
                  <option value="">Select a class group</option>
                  {attendance.classGroups?.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name} ({group.code})
                      {group.status !== 'active' ? ' — Inactive' : ''}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Attendance date" htmlFor="attendance-date">
                <Input
                  id="attendance-date"
                  type="date"
                  required
                  value={attendance.attendanceDate}
                  max={attendance.today}
                  disabled={attendance.isSaving}
                  onChange={(event) =>
                    attendance.selectAttendanceDate(event.currentTarget.value)
                  }
                />
              </FormField>
            </div>

            {/* Step 1 → Step 2 hand-off: show a compact summary once valid */}
            {hasContext && selectedGroup && (
              <div className="mt-4">
                <FilterSummary
                  groupName={selectedGroup.name}
                  groupCode={selectedGroup.code}
                  date={attendance.attendanceDate}
                  onReset={attendance.resetFilters}
                />
              </div>
            )}
          </>
        )}
      </Card>

      {/* =========================================================
          STEP 2 — Roster (only renders when context is valid)
          ========================================================= */}
      {!hasContext && attendance.classGroups && attendance.classGroups.length > 0 ? (
        <Card className="border-dashed p-8">
          <div className="mx-auto max-w-md text-center">
            <div
              aria-hidden
              className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path
                  d="M8 7h10M8 12h10M8 17h6M4 7h.01M4 12h.01M4 17h.01"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-ink">
              Select a class group and date
            </h3>
            <p className="mt-1 text-sm text-muted">
              The student roster will appear here once you choose a class group
              and attendance date above.
            </p>
          </div>
        </Card>
      ) : null}

      {hasContext && selectedGroup && !(attendance.rosterForbidden && attendance.summaryForbidden) && (
        <Card aria-label="Daily attendance summary" className="mb-6 p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-ink">
                Daily attendance summary
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {dailySummary
                  ? `${dailySummary.class_group.name} (${dailySummary.class_group.code}) · ${dailySummary.date}`
                  : `${selectedGroup.name} (${selectedGroup.code}) · ${attendance.attendanceDate}`}
              </p>
            </div>
            {dailySummary && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">
                  {dailySummary.summary.total_records} recorded
                </Badge>
                {!isInactiveGroup && (
                  <Badge
                    variant={
                      dailySummary.summary.unrecorded_students === 0
                        ? 'success'
                        : 'warning'
                    }
                  >
                    {dailySummary.summary.unrecorded_students === 0
                      ? 'All recorded'
                      : `${dailySummary.summary.unrecorded_students} unrecorded`}
                  </Badge>
                )}
              </div>
            )}
          </div>

          {attendance.isLoadingSummary ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }, (_, index) => (
                <StatCardSkeleton key={index} />
              ))}
            </div>
          ) : attendance.summaryForbidden ? (
            <ErrorState
              title="Daily summary access denied"
              description={
                attendance.summaryForbiddenMessage ||
                'You do not have permission to view the attendance summary for this class group and date.'
              }
              onRetry={attendance.retrySummary}
            />
          ) : attendance.summaryError ? (
            <ErrorState
              title="Daily summary could not be loaded"
              description={attendance.summaryError}
              onRetry={attendance.retrySummary}
            />
          ) : dailySummary ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {summaryMetrics.map((metric) => (
                  <div
                    key={metric.key}
                    className="rounded-card border border-line bg-canvas/50 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={metric.variant}>{metric.label}</Badge>
                    </div>
                    <p className="mt-2.5 text-2xl font-semibold tracking-tight text-ink tabular-nums">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs text-muted">{metric.detail}</p>
                  </div>
                ))}
              </div>
              {isSummaryEmpty && (
                <p className="mt-3 text-xs text-muted" role="status">
                  No attendance records or expected active students were found
                  for this class group on this date.
                </p>
              )}
            </>
          ) : null}
        </Card>
      )}

      {hasContext && selectedGroup && (
        <Card className="overflow-hidden">
          {/* Header with step number */}
          <div className="flex flex-col gap-3 border-b border-line/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
              >
                2
              </span>
              <div>
                <h2 className="font-bold text-ink">
                  {isInactiveGroup ? 'Attendance history' : 'Record attendance'} —{' '}
                  {selectedGroup.name}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {selectedGroup.code} · {attendance.attendanceDate}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:pl-10">
              {isInactiveGroup && <Badge variant="neutral">Inactive</Badge>}
              {rosterHeaderBadges.map((badge) => (
                <Badge key={badge.key} variant={badge.variant}>
                  {badge.label}
                </Badge>
              ))}
            </div>
          </div>

          {isInactiveGroup && (
            <Alert className="m-4 sm:mx-5" tone="warning">
              This class group is inactive. New attendance cannot be recorded;
              any historical records for this date are read-only.
            </Alert>
          )}

          {attendance.saveErrors && (
            <Alert className="m-4 sm:mx-5" tone="error">
              <p className="font-semibold">Attendance could not be saved.</p>
              <ul className="mt-1 list-inside list-disc">
                {attendance.saveErrors.map((message, index) => (
                  <li key={`${message}-${index}`}>{message}</li>
                ))}
              </ul>
            </Alert>
          )}

          {attendance.saveSuccess && (
            <Alert className="m-4 sm:mx-5" tone="success">
              {attendance.saveSuccess}
            </Alert>
          )}

          {attendance.isLoadingRoster ? (
            <TableSkeleton columns={3} rows={6} />
          ) : attendance.rosterForbidden ? (
            <div className="p-5">
              <ErrorState
                title="Attendance access denied for this selection"
                description={
                  attendance.rosterForbiddenMessage ||
                  'You do not have permission to access attendance for this class group on the selected date. Choose a different class group or date within your assigned academic year.'
                }
                onRetry={attendance.retryRoster}
              />
            </div>
          ) : attendance.rosterError ? (
            <div className="p-5">
              <ErrorState
                title="Student roster could not be loaded"
                description={attendance.rosterError}
                onRetry={attendance.retryRoster}
              />
            </div>
          ) : roster?.students.length === 0 ? (
            <EmptyState
              title={
                isInactiveGroup
                  ? 'No historical attendance records'
                  : 'No students in this roster'
              }
              description={
                isInactiveGroup
                  ? 'No attendance was recorded for this inactive class group on the selected date.'
                  : 'There are no students to record for this class group and date.'
              }
            />
          ) : roster ? (
            <>
              {!isInactiveGroup && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/50 px-4 py-3 sm:px-5">
                  <p className="text-sm text-muted">
                    Update saved rows or fill in the remaining students, then
                    save.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={!canBulkPresent}
                      onClick={markAllPresent}
                    >
                      Mark all present
                    </Button>
                  </div>
                </div>
              )}

              <DataTable
                caption={`Student attendance for ${selectedGroup.name}`}
                columns={columns}
                rows={roster.students}
                getRowKey={(item) => item.student.id}
              />

              <div className="sticky bottom-0 z-10 flex flex-col gap-3 border-t border-line/50 bg-surface/95 px-4 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-ink">
                    {isInactiveGroup
                      ? 'Read-only historical attendance view.'
                      : pagePendingCount > 0
                        ? `${pagePendingCount} student${
                            pagePendingCount === 1 ? '' : 's'
                          } on this page still need a status.`
                        : 'Every student on this page has a status.'}
                  </p>
                  <p className="text-xs text-muted">
                    Page {roster.pagination.current_page} of{' '}
                    {roster.pagination.last_page}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {roster.pagination.last_page > 1 && (
                    <>
                      <Button
                        disabled={
                          roster.pagination.current_page <= 1 ||
                          attendance.isSaving
                        }
                        size="sm"
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          attendance.changeRosterPage(
                            roster.pagination.current_page - 1,
                          )
                        }
                      >
                        Previous
                      </Button>
                      <Button
                        disabled={
                          roster.pagination.current_page >=
                            roster.pagination.last_page ||
                          attendance.isSaving
                        }
                        size="sm"
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          attendance.changeRosterPage(
                            roster.pagination.current_page + 1,
                          )
                        }
                      >
                        Next
                      </Button>
                    </>
                  )}
                  {!isInactiveGroup && (
                    <Button
                      type="button"
                      loading={attendance.isSaving}
                      disabled={!attendance.canSave || attendance.isSaving}
                      onClick={() => void attendance.saveCurrentPage()}
                    >
                      Save attendance
                    </Button>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </Card>
      )}
        </>
      )}
    </>
  )
}