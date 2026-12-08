import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { Alert } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { CloseIcon } from '../../../components/ui/icons'
import { ApiError } from '../../../lib/api-client'
import { schoolEventsApi } from '../school-events-api'
import { getClassGroups } from '../../class-groups/class-groups-api'
import type { ClassGroup } from '../../class-groups/types'
import type { CreateSchoolEventPayload } from '../types'

interface SchoolEventFormProps {
  onCancel: () => void
  onSaved: (message: string) => void
}

function addTimezoneToDatetimeLocal(value: string): string {
  if (!value) return value
  const date = new Date(value)
  if (isNaN(date.getTime())) return value
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0')
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0')
  return `${value}:00${sign}${hours}:${minutes}`
}

export function SchoolEventForm({ onCancel, onSaved }: SchoolEventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [classGroupsLoading, setClassGroupsLoading] = useState(true)
  const [audienceType, setAudienceType] = useState<'all_parents' | 'class_groups'>('all_parents')
  const [isAllDay, setIsAllDay] = useState(false)
  const [startsAt] = useState(new Date().toISOString().slice(0, 16))
  const [endsAt] = useState(new Date(Date.now() + 3600000).toISOString().slice(0, 16))
  const [startDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate] = useState(new Date().toISOString().slice(0, 10))
  const submissionInProgress = useRef(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Open the dialog when component mounts
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
    return () => {
      if (dialog && dialog.open) {
        dialog.close()
      }
    }
  }, [])

  async function loadClassGroups(): Promise<void> {
    try {
      const res = await getClassGroups({ page: 1, perPage: 100 })
      setClassGroups(res.data)
    } catch {
      setClassGroups([])
    } finally {
      setClassGroupsLoading(false)
    }
  }

  useEffect(() => {
    loadClassGroups()
  }, [])

  function fieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (submissionInProgress.current) return

    setFormError(null)
    setFieldErrors({})

    const formData = new FormData(event.currentTarget)
    const isAllDayValue = formData.get('is_all_day') === 'on'
    const audienceTypeValue = String(formData.get('audience_type') ?? 'all_parents')

    const payload: CreateSchoolEventPayload = {
      title: String(formData.get('title') ?? '').trim(),
      description: String(formData.get('description') ?? '').trim() || undefined,
      location: String(formData.get('location') ?? '').trim() || undefined,
      audience_type: audienceTypeValue as 'all_parents' | 'class_groups',
      is_all_day: isAllDayValue,
      class_group_ids: audienceTypeValue === 'class_groups'
        ? formData.getAll('class_group_ids').map((v) => Number(v))
        : undefined,
    }

    if (isAllDayValue) {
      const startDateValue = String(formData.get('start_date') ?? '').trim()
      const endDateValue = String(formData.get('end_date') ?? '').trim()
      if (startDateValue) payload.start_date = startDateValue
      if (endDateValue) payload.end_date = endDateValue
    } else {
      const startsAtValue = String(formData.get('starts_at') ?? '').trim()
      const endsAtValue = String(formData.get('ends_at') ?? '').trim()
      if (startsAtValue) payload.starts_at = addTimezoneToDatetimeLocal(startsAtValue)
      if (endsAtValue) payload.ends_at = addTimezoneToDatetimeLocal(endsAtValue)
    }

    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await schoolEventsApi.create(payload)
      onSaved('School event created successfully.')
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.validationErrors)
      }
      setFormError(
        error instanceof Error
          ? error.message
          : 'The school event could not be created. Please try again.',
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  function handleClose(): void {
    if (isSubmitting) return
    onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-panel border border-line bg-surface p-0 text-ink shadow-[var(--shadow-dialog)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
      onCancel={(event) => {
        if (isSubmitting) event.preventDefault()
        else handleClose()
      }}
      onClick={(event) => {
        if (!isSubmitting && event.target === event.currentTarget) handleClose()
      }}
    >
      <form
        aria-busy={isSubmitting}
        aria-labelledby={titleId}
        className="flex max-h-[90vh] flex-col"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink" id={titleId}>
              Create School Event
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Add a new school event for parents and students.
            </p>
          </div>
          <button
            aria-label="Close modal"
            className="shrink-0 rounded-control p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting}
            type="button"
            onClick={handleClose}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          {classGroupsLoading && (
            <div className="mb-4 flex items-center gap-2 text-sm text-muted">
              <span className="size-4 animate-spin rounded-full border-2 border-primary border-r-transparent" />
              Loading class groups…
            </div>
          )}

          {formError && (
            <Alert className="mb-5" tone="error">
              {formError}
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <fieldset disabled={isSubmitting} className="contents">
              <FormField
                error={fieldError('title')}
                htmlFor="school-event-title"
                label="Title"
                helperText="Required"
              >
                <Input
                  autoComplete="off"
                  defaultValue=""
                  id="school-event-title"
                  invalid={Boolean(fieldError('title'))}
                  maxLength={255}
                  name="title"
                  placeholder="Event title"
                  required
                />
              </FormField>

              <FormField
                htmlFor="school-event-description"
                label="Description"
                helperText="Optional"
              >
                <textarea
                  className="min-h-24 w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink transition placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted sm:min-h-10 border-line"
                  defaultValue=""
                  id="school-event-description"
                  name="description"
                  placeholder="Optional description"
                  rows={3}
                />
              </FormField>

              <FormField
                htmlFor="school-event-location"
                label="Location"
                helperText="Optional"
              >
                <Input
                  autoComplete="off"
                  defaultValue=""
                  id="school-event-location"
                  maxLength={255}
                  name="location"
                  placeholder="Optional location"
                />
              </FormField>

              <FormField
                error={fieldError('audience_type')}
                htmlFor="school-event-audience"
                label="Audience"
                helperText="Required"
              >
                <Select
                  defaultValue={audienceType}
                  id="school-event-audience"
                  invalid={Boolean(fieldError('audience_type'))}
                  name="audience_type"
                  onChange={(e) => setAudienceType(e.target.value as 'all_parents' | 'class_groups')}
                  required
                >
                  <option value="all_parents">All Parents</option>
                  <option value="class_groups">Specific Class Groups</option>
                </Select>
              </FormField>

              {audienceType === 'class_groups' && (
                <FormField
                  error={fieldError('class_group_ids')}
                  htmlFor="school-event-class-groups"
                  label="Class Groups"
                  helperText={classGroupsLoading ? 'Loading…' : 'Required. Select one or more.'}
                >
                  <div className="space-y-2 max-h-48 overflow-y-auto border border-line rounded-control bg-surface p-3">
                    {classGroups.length === 0 && !classGroupsLoading && (
                      <p className="text-sm text-muted">No active class groups available.</p>
                    )}
                    {classGroups.map((cg) => (
                      <label key={cg.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name="class_group_ids"
                          value={String(cg.id)}
                          className="rounded border-line text-primary focus-visible:ring-2 focus-visible:ring-focus-ring"
                        />
                        <span className="text-sm text-ink">{cg.name} ({cg.code})</span>
                      </label>
                    ))}
                  </div>
                </FormField>
              )}

              <FormField
                htmlFor="school-event-all-day"
                label="All-day event"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    defaultChecked={isAllDay}
                    id="school-event-all-day"
                    name="is_all_day"
                    onChange={(e) => setIsAllDay(e.target.checked)}
                    className="rounded border-line text-primary focus-visible:ring-2 focus-visible:ring-focus-ring"
                  />
                  <span className="text-sm font-medium text-ink">All-day event</span>
                </div>
              </FormField>

              {!isAllDay && (
                <>
                  <FormField
                    error={fieldError('starts_at')}
                    htmlFor="school-event-starts-at"
                    label="Start"
                    helperText="Required"
                  >
                    <Input
                      id="school-event-starts-at"
                      invalid={Boolean(fieldError('starts_at'))}
                      name="starts_at"
                      type="datetime-local"
                      defaultValue={startsAt}
                      required
                    />
                  </FormField>

                  <FormField
                    error={fieldError('ends_at')}
                    htmlFor="school-event-ends-at"
                    label="End"
                    helperText="Required"
                  >
                    <Input
                      id="school-event-ends-at"
                      invalid={Boolean(fieldError('ends_at'))}
                      name="ends_at"
                      type="datetime-local"
                      defaultValue={endsAt}
                      required
                    />
                  </FormField>
                </>
              )}

              {isAllDay && (
                <>
                  <FormField
                    error={fieldError('start_date')}
                    htmlFor="school-event-start-date"
                    label="Start Date"
                    helperText="Required"
                  >
                    <Input
                      id="school-event-start-date"
                      invalid={Boolean(fieldError('start_date'))}
                      name="start_date"
                      type="date"
                      defaultValue={startDate}
                      required
                    />
                  </FormField>

                  <FormField
                    error={fieldError('end_date')}
                    htmlFor="school-event-end-date"
                    label="End Date"
                    helperText="Required"
                  >
                    <Input
                      id="school-event-end-date"
                      invalid={Boolean(fieldError('end_date'))}
                      name="end_date"
                      type="date"
                      defaultValue={endDate}
                      required
                    />
                  </FormField>
                </>
              )}

              <div className="mt-2 flex flex-wrap justify-end gap-3 border-t border-line pt-4 sm:col-span-2">
                <Button
                  disabled={isSubmitting}
                  type="button"
                  variant="secondary"
                  onClick={handleClose}
                >
                  Cancel
                </Button>
                <Button loading={isSubmitting} type="submit">
                  Create Event
                </Button>
              </div>
            </fieldset>
          </div>
        </div>
      </form>
    </dialog>
  )
}