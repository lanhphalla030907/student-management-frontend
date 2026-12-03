import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import { Alert, EmptyState, ErrorState } from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { ApiError } from '../../../lib/api-client'
import {
  createAcademicTerm,
  createAcademicYear,
  updateAcademicYear,
} from '../academic-periods-api'
import {
  useAcademicYear,
  useAcademicYearTerms,
  useAcademicYears,
} from '../hooks/useAcademicYears'
import type {
  AcademicTermOption,
  AcademicYearOption,
} from '../types'

/* ---------- Helpers ---------- */

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

/* ---------- Year tabs (horizontal scroll) ---------- */

interface YearTabsProps {
  years: AcademicYearOption[]
  activeId: number | null
  onSelect: (id: number) => void
  onCreate: () => void
}

function YearTabs({ years, activeId, onSelect, onCreate }: YearTabsProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-line px-1 pb-0">
      <div role="tablist" aria-label="Academic years" className="flex gap-1">
        {years.map((year) => {
          const active = year.id === activeId
          return (
            <button
              key={year.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`year-panel-${year.id}`}
              id={`year-tab-${year.id}`}
              onClick={() => onSelect(year.id)}
              className={[
                'relative whitespace-nowrap px-3 py-2.5 text-sm font-medium transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary',
                active
                  ? 'text-ink'
                  : 'text-muted hover:text-ink',
              ].join(' ')}
            >
              <span className="flex items-center gap-2">
                {year.name}
                {year.is_current && (
                  <span
                    aria-label="Current year"
                    className="h-1.5 w-1.5 rounded-full bg-success"
                  />
                )}
              </span>
              <span
                className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full ${
                  active ? 'bg-primary' : 'bg-transparent'
                }`}
              />
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="ml-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      >
        + New year
      </button>
    </div>
  )
}

/* ---------- Modal shell ---------- */

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  footer: React.ReactNode
}

function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-full max-w-lg rounded-xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-base font-bold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
        >
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>
      <div className="p-5">{children}</div>
      <div className="flex justify-end gap-3 border-t border-line bg-canvas/30 px-5 py-3">
        {footer}
      </div>
    </dialog>
  )
}

/* ---------- Page ---------- */

export function AcademicPeriodsPage() {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [activeYearId, setActiveYearId] = useState<number | null>(null)

  // Modal states
  const [yearModal, setYearModal] = useState<'create' | 'edit' | null>(null)
  const [termModalOpen, setTermModalOpen] = useState(false)

  // Feedback
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const years = useAcademicYears({ page, perPage })
  const year = useAcademicYear(activeYearId)
  const terms = useAcademicYearTerms(activeYearId)

  const yearList = years.data?.academic_years ?? []

  // Auto-select the first year once loaded
  useEffect(() => {
    if (activeYearId === null && yearList.length > 0) {
      const current = yearList.find((y) => y.is_current) ?? yearList[0]
      setActiveYearId(current.id)
    }
  }, [yearList, activeYearId])

  function getFieldError(field: string): string | undefined {
    return fieldErrors[field]?.join(' ')
  }

  function clearFeedback(): void {
    setFormError(null)
    setFieldErrors({})
    setSuccessMessage(null)
  }

  function handleMutationError(error: unknown, fallback: string): void {
    if (error instanceof ApiError) {
      setFieldErrors(error.validationErrors)
    }
    setFormError(getErrorMessage(error, fallback))
  }

  async function handleYearSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    clearFeedback()
    const formData = new FormData(event.currentTarget)
    const input = {
      name: String(formData.get('name') ?? '').trim(),
      starts_on: String(formData.get('starts_on') ?? ''),
      ends_on: String(formData.get('ends_on') ?? ''),
    }

    setIsSaving(true)
    try {
      if (yearModal === 'edit' && activeYearId !== null) {
        await updateAcademicYear(activeYearId, input)
        setSuccessMessage('Academic year updated successfully.')
        year.retry()
      } else {
        const created = await createAcademicYear(input)
        setActiveYearId(created.id)
        setSuccessMessage('Academic year created successfully.')
      }
      setYearModal(null)
      years.retry()
    } catch (error) {
      handleMutationError(error, 'The academic year could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleTermSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    if (activeYearId === null) return

    clearFeedback()
    const formData = new FormData(event.currentTarget)
    const input = {
      name: String(formData.get('name') ?? '').trim(),
      starts_on: String(formData.get('starts_on') ?? ''),
      ends_on: String(formData.get('ends_on') ?? ''),
    }

    setIsSaving(true)
    try {
      await createAcademicTerm(activeYearId, input)
      setSuccessMessage('Academic term created successfully.')
      setTermModalOpen(false)
      terms.retry()
      year.retry()
    } catch (error) {
      handleMutationError(error, 'The academic term could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  const termColumns: TableColumn<AcademicTermOption>[] = [
    {
      key: 'name',
      header: 'Term',
      render: (term) => (
        <div>
          <p className="font-medium text-ink">{term.name}</p>
          <p className="mt-1 text-xs text-muted">
            {formatDate(term.starts_on)} – {formatDate(term.ends_on)}
          </p>
        </div>
      ),
    },
    {
      key: 'current',
      header: 'Status',
      render: (term) =>
        term.is_current ? (
          <Badge variant="success">Current</Badge>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title="Academic periods"
        description="Manage academic years and the terms within each year."
      />

      {/* Global feedback */}
      {successMessage && (
        <Alert className="mb-4" tone="success">
          {successMessage}
        </Alert>
      )}
      {formError && !yearModal && !termModalOpen && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      {/* =========================================================
          CARD WITH TABS
          ========================================================= */}
      <Card className="overflow-hidden">
        {/* Tabs bar */}
        {years.isLoading ? (
          <div className="border-b border-line px-4 py-3">
            <div className="h-6 w-40 animate-pulse rounded bg-canvas" />
          </div>
        ) : years.error ? (
          <div className="border-b border-line px-4 py-3 text-sm text-error">
            {years.error}
          </div>
        ) : yearList.length === 0 ? (
          <div className="px-4 py-3 text-sm text-muted">
            No academic years yet.{' '}
            <button
              type="button"
              onClick={() => setYearModal('create')}
              className="font-medium text-primary hover:underline"
            >
              Create the first one
            </button>
            .
          </div>
        ) : (
          <YearTabs
            years={yearList}
            activeId={activeYearId}
            onSelect={setActiveYearId}
            onCreate={() => setYearModal('create')}
          />
        )}

        {/* Tab content */}
        {activeYearId === null ? (
          <div className="p-8">
            <EmptyState
              title="No year selected"
              description="Select an academic year above, or create a new one."
            />
          </div>
        ) : year.isLoading ? (
          <TableSkeleton columns={2} rows={3} />
        ) : year.error ? (
          <div className="p-5">
            <ErrorState
              title="Academic year could not be loaded"
              description={year.error}
              onRetry={year.retry}
            />
          </div>
        ) : year.data ? (
          <div
            role="tabpanel"
            id={`year-panel-${activeYearId}`}
            aria-labelledby={`year-tab-${activeYearId}`}
            className="p-5"
          >
            {/* Year summary */}
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 rounded-lg border border-line bg-canvas/30 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Academic year
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">
                  {year.data.name}
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  {formatDate(year.data.starts_on)} –{' '}
                  {formatDate(year.data.ends_on)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {year.data.is_current && (
                  <Badge variant="success">Current</Badge>
                )}
                <Button
                  size="sm"
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    clearFeedback()
                    setYearModal('edit')
                  }}
                >
                  Edit
                </Button>
              </div>
            </div>

            {/* Terms section */}
            <div className="rounded-lg border border-line">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div>
                  <h3 className="text-sm font-bold text-ink">
                    Academic terms
                  </h3>
                  <p className="text-xs text-muted">
                    {terms.data
                      ? `${terms.data.academic_terms.length} term${
                          terms.data.academic_terms.length === 1 ? '' : 's'
                        }`
                      : 'Loading…'}
                  </p>
                </div>
                <Button
                  size="sm"
                  type="button"
                  onClick={() => {
                    clearFeedback()
                    setTermModalOpen(true)
                  }}
                >
                  + Add term
                </Button>
              </div>

              {terms.isLoading ? (
                <TableSkeleton columns={2} rows={3} />
              ) : terms.error ? (
                <div className="p-4">
                  <ErrorState
                    title="Terms could not be loaded"
                    description={terms.error}
                    onRetry={terms.retry}
                  />
                </div>
              ) : (
                <DataTable
                  caption="Academic terms"
                  columns={termColumns}
                  getRowKey={(item) => item.id}
                  rows={terms.data?.academic_terms ?? []}
                  emptyTitle="No terms yet"
                  emptyDescription="Add a term to organize this academic year."
                />
              )}
            </div>
          </div>
        ) : null}

        {/* Pagination footer */}
        {yearList.length > 0 && years.data && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-4 py-3">
            <Pagination
              currentPage={years.data.pagination.current_page}
              label="Academic year pagination"
              lastPage={years.data.pagination.last_page}
              onPageChange={setPage}
              perPage={years.data.pagination.per_page}
              total={years.data.pagination.total}
            />
            <div className="w-24 shrink-0">
              <Select
                aria-label="Years per page"
                value={perPage}
                onChange={(event) => {
                  setPerPage(Number(event.currentTarget.value))
                  setPage(1)
                }}
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size} / page
                  </option>
                ))}
              </Select>
            </div>
          </div>
        )}
      </Card>

      {/* =========================================================
          MODALS
          ========================================================= */}

      {/* Year create / edit modal */}
      <Modal
        open={yearModal !== null}
        onClose={() => {
          setYearModal(null)
          clearFeedback()
        }}
        title={
          yearModal === 'edit' ? 'Edit academic year' : 'Create academic year'
        }
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => {
                setYearModal(null)
                clearFeedback()
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="year-form"
              loading={isSaving}
            >
              {yearModal === 'edit' ? 'Save changes' : 'Create year'}
            </Button>
          </>
        }
      >
        {formError && (
          <Alert className="mb-4" tone="error">
            {formError}
          </Alert>
        )}
        <form
          id="year-form"
          aria-busy={isSaving}
          className="space-y-4"
          key={`${yearModal}-${activeYearId ?? 'new'}`}
          onSubmit={handleYearSubmit}
        >
          <FormField
            error={getFieldError('name')}
            htmlFor="academic-year-name"
            label="Name"
          >
            <Input
              defaultValue={
                yearModal === 'edit' ? year.data?.name : ''
              }
              id="academic-year-name"
              invalid={Boolean(getFieldError('name'))}
              maxLength={100}
              name="name"
              placeholder="e.g. 2024-2025"
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              error={getFieldError('starts_on')}
              htmlFor="academic-year-starts-on"
              label="Starts on"
            >
              <Input
                defaultValue={
                  yearModal === 'edit' ? year.data?.starts_on : ''
                }
                id="academic-year-starts-on"
                invalid={Boolean(getFieldError('starts_on'))}
                name="starts_on"
                required
                type="date"
              />
            </FormField>
            <FormField
              error={getFieldError('ends_on')}
              htmlFor="academic-year-ends-on"
              label="Ends on"
            >
              <Input
                defaultValue={
                  yearModal === 'edit' ? year.data?.ends_on : ''
                }
                id="academic-year-ends-on"
                invalid={Boolean(getFieldError('ends_on'))}
                min={yearModal === 'edit' ? year.data?.starts_on : undefined}
                name="ends_on"
                required
                type="date"
              />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Term create modal */}
      <Modal
        open={termModalOpen}
        onClose={() => {
          setTermModalOpen(false)
          clearFeedback()
        }}
        title={`Add term to ${year.data?.name ?? 'year'}`}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => {
                setTermModalOpen(false)
                clearFeedback()
              }}
            >
              Cancel
            </Button>
            <Button type="submit" form="term-form" loading={isSaving}>
              Create term
            </Button>
          </>
        }
      >
        {formError && (
          <Alert className="mb-4" tone="error">
            {formError}
          </Alert>
        )}
        <form
          id="term-form"
          aria-busy={isSaving}
          className="space-y-4"
          key={`term-${activeYearId}`}
          onSubmit={handleTermSubmit}
        >
          <FormField
            error={getFieldError('name')}
            htmlFor="academic-term-name"
            label="Term name"
          >
            <Input
              id="academic-term-name"
              invalid={Boolean(getFieldError('name'))}
              maxLength={100}
              name="name"
              placeholder="e.g. Semester 1"
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              error={getFieldError('starts_on')}
              htmlFor="academic-term-starts-on"
              label="Starts on"
            >
              <Input
                id="academic-term-starts-on"
                invalid={Boolean(getFieldError('starts_on'))}
                name="starts_on"
                required
                type="date"
              />
            </FormField>
            <FormField
              error={getFieldError('ends_on')}
              htmlFor="academic-term-ends-on"
              label="Ends on"
            >
              <Input
                id="academic-term-ends-on"
                invalid={Boolean(getFieldError('ends_on'))}
                name="ends_on"
                required
                type="date"
              />
            </FormField>
          </div>
        </form>
      </Modal>
    </>
  )
}