import { useMemo, useState } from 'react'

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
import { Select } from '../../../components/ui/Select'
import { CloseIcon } from '../../../components/ui/icons'
import { ApiError } from '../../../lib/api-client'
import {
  useAcademicYears,
} from '../../academic-periods/hooks/useAcademicYears'
import { getApiErrorDetails } from '../../auth/auth-errors'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import { useStudents } from '../../students/hooks/useStudents'
import {
  bulkAssignClassGroupStudents,
  deleteClassGroupStudentAssignment,
} from '../class-group-assignments-api'
import { useClassGroupStudentAssignments } from '../hooks/useClassGroupStudentAssignments'
import type { BulkClassGroupStudentAssignmentError } from '../types'

interface ClassGroupAssignmentPanelProps {
  onClose: () => void
  onAssigned: (assignedCount: number) => void
}

export function ClassGroupAssignmentPanel({
  onClose,
  onAssigned,
}: ClassGroupAssignmentPanelProps) {
  const [selectedYearId, setSelectedYearId] = useState<number | null>(null)
  const [selectedClassGroupId, setSelectedClassGroupId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([])
  const [isAssigning, setIsAssigning] = useState(false)
  const [removingId, setRemovingId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [assignErrors, setAssignErrors] = useState<BulkClassGroupStudentAssignmentError[]>([])
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const yearOptions = academicYears.data?.academic_years ?? []
  const activeYearId =
    selectedYearId ??
    yearOptions.find((year) => year.is_current)?.id ??
    yearOptions[0]?.id ??
    null

  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const classGroupOptions = classGroups.data?.data ?? []
  const activeClassGroupId = selectedClassGroupId ?? classGroupOptions[0]?.id ?? null

  const assignments = useClassGroupStudentAssignments(
    {
      academicYearId: activeYearId,
      classGroupId: activeClassGroupId,
      page: 1,
      perPage: 100,
    },
    activeYearId !== null && activeClassGroupId !== null,
  )

  const assignedStudentIds = useMemo(
    () =>
      new Set(
        (assignments.data?.assignments ?? []).map((item) => item.student_id),
      ),
    [assignments.data],
  )

  const students = useStudents({
    search: search,
    status: 'active',
    sortBy: 'name',
    sortOrder: 'asc',
    page: 1,
    perPage: 50,
  })

  const availableStudents = (students.data?.students ?? []).filter(
    (student) => !assignedStudentIds.has(student.id),
  )

  function resetFeedback(): void {
    setErrorMessage(null)
    setFieldErrors({})
    setAssignErrors([])
    setSuccessMessage(null)
  }

  function toggleStudent(studentId: number): void {
    setSelectedStudentIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    )
  }

  async function handleAssign(): Promise<void> {
    if (
      activeYearId === null ||
      activeClassGroupId === null ||
      selectedStudentIds.length === 0 ||
      isAssigning
    ) {
      return
    }

    setIsAssigning(true)
    resetFeedback()

    try {
      const result = await bulkAssignClassGroupStudents({
        class_group_id: activeClassGroupId,
        academic_year_id: activeYearId,
        student_ids: selectedStudentIds,
      })

      setAssignErrors(result.errors)
      setSelectedStudentIds([])

      if (result.assigned_count > 0) {
        setSuccessMessage(
          `Assigned ${result.assigned_count} student${result.assigned_count === 1 ? '' : 's'} to the class group.`,
        )
        onAssigned(result.assigned_count)
      }

      assignments.retry()
      students.retry()
    } catch (error) {
      if (error instanceof ApiError) {
        const details = getApiErrorDetails(error)
        setErrorMessage(details.message)
        setFieldErrors(details.fieldErrors)
      } else {
        setErrorMessage(
          error instanceof Error ? error.message : 'Assignment failed.',
        )
      }
    } finally {
      setIsAssigning(false)
    }
  }

  async function handleRemove(assignmentId: number): Promise<void> {
    if (removingId !== null) {
      return
    }

    setRemovingId(assignmentId)
    resetFeedback()

    try {
      await deleteClassGroupStudentAssignment(assignmentId)
      setSuccessMessage('Assignment removed. Historical enrollments are preserved.')
      assignments.retry()
      students.retry()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'The assignment could not be removed.',
      )
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <Card className="mb-6 overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Class group student assignments
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            Assign students to a class group for an academic year. Assignments are the
            authoritative class membership source for missing enrollment generation.
          </p>
        </div>
        <button
          aria-label="Close assignment panel"
          className="rounded-control p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
          onClick={onClose}
          type="button"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {(academicYears.error || classGroups.error) && (
          <Alert tone="error">
            {academicYears.error ?? classGroups.error}
          </Alert>
        )}

        {errorMessage ? (
          <Alert tone="error">
            <p className="font-medium">{errorMessage}</p>
            {Object.keys(fieldErrors).length > 0 ? (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                {Object.entries(fieldErrors).map(([field, message]) => (
                  <li key={field}>{message}</li>
                ))}
              </ul>
            ) : null}
          </Alert>
        ) : null}

        {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}

        {assignErrors.length > 0 ? (
          <Alert tone="warning">
            <p className="font-medium">
              {assignErrors.length} student
              {assignErrors.length === 1 ? '' : 's'} could not be assigned:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
              {assignErrors.map((item) => (
                <li key={item.student_id}>
                  Student #{item.student_id}: {item.message}
                </li>
              ))}
            </ul>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField htmlFor="assignment-year" label="Academic year">
            <Select
              disabled={academicYears.isLoading || yearOptions.length === 0}
              id="assignment-year"
              onChange={(event) => {
                const value = Number(event.target.value)
                setSelectedYearId(Number.isInteger(value) && value > 0 ? value : null)
                setSelectedStudentIds([])
                resetFeedback()
              }}
              value={activeYearId ? String(activeYearId) : ''}
            >
              {academicYears.isLoading ? (
                <option value="">Loading academic years…</option>
              ) : yearOptions.length === 0 ? (
                <option value="">No academic years available</option>
              ) : (
                yearOptions.map((year) => (
                  <option key={year.id} value={year.id}>
                    {year.name}
                    {year.is_current ? ' (Current)' : ''}
                  </option>
                ))
              )}
            </Select>
          </FormField>

          <FormField htmlFor="assignment-class-group" label="Class group">
            <Select
              disabled={classGroups.isLoading || classGroupOptions.length === 0}
              id="assignment-class-group"
              onChange={(event) => {
                const value = Number(event.target.value)
                setSelectedClassGroupId(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
                setSelectedStudentIds([])
                resetFeedback()
              }}
              value={activeClassGroupId ? String(activeClassGroupId) : ''}
            >
              {classGroups.isLoading ? (
                <option value="">Loading class groups…</option>
              ) : classGroupOptions.length === 0 ? (
                <option value="">No class groups available</option>
              ) : (
                classGroupOptions.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} ({group.code})
                  </option>
                ))
              )}
            </Select>
          </FormField>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">
              Assigned students ({assignedStudentIds.size})
            </h3>
          </div>
          {assignments.isLoading ? (
            <LoadingState label="Loading assigned students…" />
          ) : assignments.error ? (
            <ErrorState
              description={assignments.error}
              onRetry={assignments.retry}
              title="Assignments unavailable"
            />
          ) : (assignments.data?.assignments.length ?? 0) === 0 ? (
            <EmptyState
              description="No students are assigned to this class group for the selected year yet."
              title="No assigned students"
            />
          ) : (
            <ul className="divide-y divide-line rounded-control border border-line">
              {assignments.data?.assignments.map((item) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                  key={item.id}
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      {item.student?.name ?? `Student #${item.student_id}`}
                    </p>
                    <p className="text-xs text-muted">{item.student?.email ?? '—'}</p>
                  </div>
                  <Button
                    disabled={removingId === item.id}
                    loading={removingId === item.id}
                    onClick={() => void handleRemove(item.id)}
                    type="button"
                    variant="ghost"
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-line pt-4">
          <h3 className="mb-2 text-sm font-semibold text-ink">
            Add students
          </h3>
          <FormField htmlFor="assignment-search" label="Search active students">
            <Input
              autoComplete="off"
              id="assignment-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email"
              type="search"
              value={search}
            />
          </FormField>

          <div className="mt-3 max-h-64 overflow-y-auto rounded-control border border-line">
            {students.isLoading ? (
              <LoadingState label="Loading students…" />
            ) : students.error ? (
              <ErrorState
                description={students.error}
                onRetry={students.retry}
                title="Students unavailable"
              />
            ) : availableStudents.length === 0 ? (
              <EmptyState
                description="No active unassigned students match your search."
                title="No students to add"
              />
            ) : (
              <ul className="divide-y divide-line">
                {availableStudents.map((student) => (
                  <li key={student.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5">
                      <input
                        checked={selectedStudentIds.includes(student.id)}
                        className="size-4 rounded border-line text-primary focus:ring-primary"
                        onChange={() => toggleStudent(student.id)}
                        type="checkbox"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium text-ink">
                          {student.name}
                        </span>
                        <span className="block text-xs text-muted">
                          {student.email}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              disabled={
                selectedStudentIds.length === 0 ||
                activeYearId === null ||
                activeClassGroupId === null
              }
              loading={isAssigning}
              onClick={() => void handleAssign()}
              type="button"
            >
              Assign selected ({selectedStudentIds.length})
            </Button>
            {selectedStudentIds.length > 0 ? (
              <Button
                onClick={() => setSelectedStudentIds([])}
                type="button"
                variant="ghost"
              >
                Clear selection
              </Button>
            ) : null}
            <Badge variant="neutral">
              One class group per student per academic year
            </Badge>
          </div>
        </div>
      </div>
    </Card>
  )
}