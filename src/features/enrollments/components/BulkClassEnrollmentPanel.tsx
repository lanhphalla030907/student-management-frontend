import { useEffect, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Alert } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Select } from '../../../components/ui/Select'
import { CloseIcon } from '../../../components/ui/icons'
import { ApiError } from '../../../lib/api-client'
import {
  useAcademicYearTerms,
  useAcademicYears,
} from '../../academic-periods/hooks/useAcademicYears'
import { getApiErrorDetails } from '../../auth/auth-errors'
import { useClassGroups } from '../../class-groups/hooks/useClassGroups'
import {
  confirmBulkClassEnrollment,
  previewBulkClassEnrollment,
} from '../enrollments-api'
import type {
  BulkClassEnrollmentConfirmResult,
  BulkClassEnrollmentPreview,
} from '../types'

interface BulkClassEnrollmentPanelProps {
  onClose: () => void
  onCompleted: (summary: BulkClassEnrollmentConfirmResult) => void
  refreshToken?: number
}

export function BulkClassEnrollmentPanel({
  onClose,
  onCompleted,
  refreshToken = 0,
}: BulkClassEnrollmentPanelProps) {
  const [selectedYearId, setSelectedYearId] = useState<number | null>(null)
  const [selectedTermId, setSelectedTermId] = useState<number | null>(null)
  const [selectedClassGroupId, setSelectedClassGroupId] = useState<
    number | null
  >(null)

  const [preview, setPreview] = useState<BulkClassEnrollmentPreview | null>(
    null,
  )
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [result, setResult] =
    useState<BulkClassEnrollmentConfirmResult | null>(null)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const yearOptions = academicYears.data?.academic_years ?? []
  const activeYearId =
    selectedYearId ??
    yearOptions.find((year) => year.is_current)?.id ??
    yearOptions[0]?.id ??
    null

  const academicTerms = useAcademicYearTerms(activeYearId)
  const termOptions = academicTerms.data?.academic_terms ?? []
  const activeTermId =
    selectedTermId !== null &&
    termOptions.some((term) => term.id === selectedTermId)
      ? selectedTermId
      : (termOptions.find((term) => term.is_current)?.id ??
        termOptions[0]?.id ??
        null)

  const classGroups = useClassGroups({ page: 1, perPage: 100 })
  const classGroupOptions = classGroups.data?.data ?? []
  const activeClassGroupId =
    selectedClassGroupId ?? classGroupOptions[0]?.id ?? null

  function clearWorkflowState(): void {
    setPreview(null)
    setConfirmChecked(false)
    setResult(null)
    setErrorMessage(null)
    setFieldErrors({})
  }

  async function handlePreview(): Promise<void> {
    if (
      activeYearId === null ||
      activeTermId === null ||
      activeClassGroupId === null ||
      isPreviewing ||
      isConfirming
    ) {
      return
    }

    setIsPreviewing(true)
    setErrorMessage(null)
    setFieldErrors({})
    setResult(null)
    setConfirmChecked(false)

    try {
      const response = await previewBulkClassEnrollment({
        academic_year_id: activeYearId,
        academic_term_id: activeTermId,
        class_group_id: activeClassGroupId,
      })
      setPreview(response)
    } catch (error) {
      setPreview(null)
      if (error instanceof ApiError) {
        const details = getApiErrorDetails(error)
        setErrorMessage(details.message)
        setFieldErrors(details.fieldErrors)
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Bulk enrollment preview failed.',
        )
      }
    } finally {
      setIsPreviewing(false)
    }
  }

  async function handleConfirm(): Promise<void> {
    if (
      !preview ||
      !confirmChecked ||
      isConfirming ||
      isPreviewing ||
      preview.expected_enrollment_count === 0
    ) {
      return
    }

    setIsConfirming(true)
    setErrorMessage(null)
    setFieldErrors({})

    try {
      const summary = await confirmBulkClassEnrollment({
        academic_year_id: preview.academic_year.id,
        academic_term_id: preview.academic_term.id,
        class_group_id: preview.class_group.id,
      })
      setResult(summary)
      setPreview(null)
      setConfirmChecked(false)
      onCompleted(summary)
    } catch (error) {
      if (error instanceof ApiError) {
        const details = getApiErrorDetails(error)
        setErrorMessage(details.message)
        setFieldErrors(details.fieldErrors)
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Bulk enrollment could not be completed.',
        )
      }
    } finally {
      setIsConfirming(false)
    }
  }

  const canPreview =
    activeYearId !== null &&
    activeTermId !== null &&
    activeClassGroupId !== null &&
    !isPreviewing &&
    !isConfirming

  // Re-run the preview when the parent signals that class group assignments
  // changed (e.g. after assigning new students), but only if a preview is
  // already on screen so we never auto-run the workflow unexpectedly.
  const handlePreviewRef = useRef(handlePreview)
  useEffect(() => {
    handlePreviewRef.current = handlePreview
  })
  const lastRefreshToken = useRef(refreshToken)
  useEffect(() => {
    if (lastRefreshToken.current !== refreshToken) {
      lastRefreshToken.current = refreshToken
      if (preview) {
        void handlePreviewRef.current()
      }
    }
  }, [refreshToken, preview])

  return (
    <Card className="mb-6 overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Enroll entire class
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            Preview missing enrollments across active students and active course
            offerings for a class group, then confirm to create them.
          </p>
        </div>
        <button
          aria-label="Close bulk enrollment panel"
          className="rounded-control p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink"
          onClick={onClose}
          type="button"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {(academicYears.error || academicTerms.error || classGroups.error) && (
          <Alert tone="error">
            {academicYears.error ??
              academicTerms.error ??
              classGroups.error}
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

        {result ? (
          <Alert tone="success">
            <p className="font-semibold">
              Bulk class enrollment completed for {result.class_group.name} (
              {result.academic_year.name} · {result.academic_term.name})
            </p>
            <p className="mt-1 text-xs">
              Created {result.created_count} new enrollment
              {result.created_count === 1 ? '' : 's'} · Skipped{' '}
              {result.skipped_count} existing record
              {result.skipped_count === 1 ? '' : 's'} across{' '}
              {result.active_student_count} active students and{' '}
              {result.active_course_offering_count} active course offerings.
            </p>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <FormField
            error={fieldErrors.academic_year_id}
            htmlFor="bulk-academic-year"
            label="Academic year"
          >
            <Select
              disabled={academicYears.isLoading || yearOptions.length === 0}
              id="bulk-academic-year"
              invalid={Boolean(fieldErrors.academic_year_id)}
              onChange={(event) => {
                const value = Number(event.target.value)
                setSelectedYearId(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
                setSelectedTermId(null)
                clearWorkflowState()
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

          <FormField
            error={fieldErrors.academic_term_id}
            htmlFor="bulk-academic-term"
            label="Academic term"
          >
            <Select
              disabled={academicTerms.isLoading || termOptions.length === 0}
              id="bulk-academic-term"
              invalid={Boolean(fieldErrors.academic_term_id)}
              onChange={(event) => {
                const value = Number(event.target.value)
                setSelectedTermId(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
                clearWorkflowState()
              }}
              value={activeTermId ? String(activeTermId) : ''}
            >
              {academicTerms.isLoading ? (
                <option value="">Loading academic terms…</option>
              ) : termOptions.length === 0 ? (
                <option value="">No academic terms available</option>
              ) : (
                termOptions.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                    {term.is_current ? ' (Current)' : ''}
                  </option>
                ))
              )}
            </Select>
          </FormField>

          <FormField
            error={fieldErrors.class_group_id}
            htmlFor="bulk-class-group"
            label="Class group"
          >
            <Select
              disabled={classGroups.isLoading || classGroupOptions.length === 0}
              id="bulk-class-group"
              invalid={Boolean(fieldErrors.class_group_id)}
              onChange={(event) => {
                const value = Number(event.target.value)
                setSelectedClassGroupId(
                  Number.isInteger(value) && value > 0 ? value : null,
                )
                clearWorkflowState()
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

        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={!canPreview}
            loading={isPreviewing}
            onClick={() => void handlePreview()}
            type="button"
            variant="secondary"
          >
            {preview ? 'Refresh preview' : 'Preview enrollments'}
          </Button>
        </div>

        {preview ? (
          <div className="space-y-4 rounded-card border border-line bg-canvas/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Preview: {preview.class_group.name} ({preview.class_group.code})
                </h3>
                <p className="mt-0.5 text-xs text-muted">
                  {preview.academic_year.name} · {preview.academic_term.name}
                </p>
              </div>
              <Badge
                variant={
                  preview.expected_enrollment_count > 0 ? 'info' : 'neutral'
                }
              >
                {preview.expected_enrollment_count} to create ·{' '}
                {preview.skipped_enrollment_count} skipped
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-control border border-line bg-surface p-3">
                <p className="text-xs text-muted">Active students</p>
                <p className="mt-1 text-lg font-semibold text-ink tabular-nums">
                  {preview.active_student_count}
                </p>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <p className="text-xs text-muted">Active offerings</p>
                <p className="mt-1 text-lg font-semibold text-ink tabular-nums">
                  {preview.active_course_offering_count}
                </p>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <p className="text-xs text-muted">New enrollments</p>
                <p className="mt-1 text-lg font-semibold text-primary tabular-nums">
                  {preview.expected_enrollment_count}
                </p>
              </div>
              <div className="rounded-control border border-line bg-surface p-3">
                <p className="text-xs text-muted">Existing to skip</p>
                <p className="mt-1 text-lg font-semibold text-ink tabular-nums">
                  {preview.skipped_enrollment_count}
                </p>
              </div>
            </div>

            {preview.skipped_enrollments.length > 0 ? (
              <div className="rounded-control border border-line bg-surface">
                <div className="border-b border-line px-3.5 py-2.5">
                  <p className="text-xs font-semibold text-ink">
                    Existing records to skip &amp; preserve (
                    {preview.skipped_enrollments.length})
                  </p>
                </div>
                <div className="max-h-56 overflow-y-auto divide-y divide-line">
                  {preview.skipped_enrollments.map((item) => (
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      key={item.existing_enrollment_id}
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-ink">
                          {item.student_name}{' '}
                          <span className="text-muted">
                            (Student #{item.student_id})
                          </span>
                        </p>
                        <p className="text-muted">
                          {item.course_code ?? `Offering #${item.course_offering_id}`}
                          {item.course_title ? ` · ${item.course_title}` : ''}
                        </p>
                      </div>
                      <Badge
                        dot={false}
                        variant={
                          item.existing_status === 'enrolled'
                            ? 'success'
                            : item.existing_status === 'completed'
                              ? 'info'
                              : 'neutral'
                        }
                      >
                        {item.existing_status} (#{item.existing_enrollment_id})
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {preview.expected_enrollment_count === 0 ? (
              <Alert tone="info">
                All eligible students already have enrollment records for every
                active course offering in this period. Nothing new will be
                created.
              </Alert>
            ) : (
              <div className="space-y-3 border-t border-line pt-4">
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-ink">
                  <input
                    checked={confirmChecked}
                    className="mt-0.5 size-4 rounded border-line text-primary focus:ring-primary"
                    onChange={(event) =>
                      setConfirmChecked(event.target.checked)
                    }
                    type="checkbox"
                  />
                  <span>
                    I confirm creating{' '}
                    <strong className="font-semibold">
                      {preview.expected_enrollment_count}
                    </strong>{' '}
                    new enrollment record
                    {preview.expected_enrollment_count === 1 ? '' : 's'} for{' '}
                    {preview.class_group.name} while keeping{' '}
                    {preview.skipped_enrollment_count} existing record
                    {preview.skipped_enrollment_count === 1 ? '' : 's'}{' '}
                    unchanged.
                  </span>
                </label>

                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={!confirmChecked || isConfirming || isPreviewing}
                    loading={isConfirming}
                    onClick={() => void handleConfirm()}
                    type="button"
                  >
                    Confirm &amp; enroll class
                  </Button>
                  <Button
                    disabled={isConfirming}
                    onClick={clearWorkflowState}
                    type="button"
                    variant="secondary"
                  >
                    Clear preview
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </Card>
  )
}
