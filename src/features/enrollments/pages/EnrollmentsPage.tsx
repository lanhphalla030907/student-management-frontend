import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { DataTable, type TableColumn } from '../../../components/ui/DataTable'
import {
  Alert,
  EmptyState,
  ErrorState,
} from '../../../components/ui/Feedback'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import { TableSkeleton } from '../../../components/ui/Skeleton'
import { CloseIcon } from '../../../components/ui/icons'
import { useAuth } from '../../auth/useAuth'
import {
  cancelEnrollment,
  deleteEnrollment,
} from '../enrollments-api'
import { EnrollmentForm } from '../components/EnrollmentForm'
import { BulkClassEnrollmentPanel } from '../components/BulkClassEnrollmentPanel'
import { ClassGroupAssignmentPanel } from '../../class-group-assignments/components/ClassGroupAssignmentPanel'
import { useEnrollments } from '../hooks/useEnrollments'
import type {
  BulkClassEnrollmentConfirmResult,
  Enrollment,
  EnrollmentListQuery,
  EnrollmentStatus,
} from '../types'

/* =========================================================
   ACTION MENU COMPONENT
   ========================================================= */

interface ActionMenuItem {
  label: string
  icon?: ReactNode
  onClick: () => void
  danger?: boolean
}

function ActionMenu({ items }: { items: ActionMenuItem[] }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ top: 0, left: 0 })

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const toggleMenu = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      setCoords({
        top: rect.bottom + 4,
        left: rect.right - 192, // 192px = w-48
      })
    }
    setOpen((prev) => !prev)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open actions"
        className="flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5">
          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
        </svg>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: coords.top, left: coords.left }}
          className="fixed z-[100] w-48 rounded-lg border border-line bg-surface py-1 shadow-lg animate-in fade-in zoom-in-95 duration-100"
        >
          {items.map((item, index) => (
            <button
              key={index}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false)
                item.onClick()
              }}
              className={[
                'flex w-full items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors',
                item.danger
                  ? 'text-danger-600 hover:bg-danger-50'
                  : 'text-ink hover:bg-canvas',
              ].join(' ')}
            >
              {item.icon && (
                <span
                  aria-hidden="true"
                  className={item.danger ? 'text-danger-600' : 'text-muted'}
                >
                  {item.icon}
                </span>
              )}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/* =========================================================
   MODAL COMPONENT
   ========================================================= */

function Modal({ 
  open, 
  title, 
  onClose, 
  children, 
  footer 
}: { 
  open: boolean; 
  title: string; 
  onClose: () => void; 
  children: ReactNode; 
  footer: ReactNode; 
}) {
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
      className="m-auto w-full max-w-md rounded-xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-base font-bold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
      <div className="flex justify-end gap-3 border-t border-line bg-canvas/30 px-5 py-3">
        {footer}
      </div>
    </dialog>
  )
}

/* =========================================================
   ICONS
   ========================================================= */

const IconEdit = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
  </svg>
)

const IconCancel = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const IconDelete = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

/* =========================================================
   HELPERS
   ========================================================= */

function readEnrollmentStatus(value: string | null): EnrollmentStatus | '' {
  return value === 'enrolled' || value === 'dropped' || value === 'completed'
    ? value
    : ''
}

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function readOptionalPositiveInteger(value: string | null): number | null {
  if (value === null) return null
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

/* =========================================================
   MAIN PAGE COMPONENT
   ========================================================= */

export function EnrollmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'
  
  const [formKey, setFormKey] = useState(0)
  const [formEnrollment, setFormEnrollment] = useState<Enrollment | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isBulkOpen, setIsBulkOpen] = useState(false)
  const [isAssignmentOpen, setIsAssignmentOpen] = useState(false)
  const [bulkRefreshKey, setBulkRefreshKey] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  
  const [pendingAction, setPendingAction] = useState<{
    type: 'cancel' | 'delete'
    enrollment: Enrollment
  } | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isActing, setIsActing] = useState(false)

  const courseOfferingId = readOptionalPositiveInteger(
    searchParams.get('course_offering_id'),
  )
  const status = readEnrollmentStatus(searchParams.get('status'))
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  
  const query: EnrollmentListQuery = {
    courseOfferingId,
    status,
    page,
    perPage,
  }
  
  const { data, error, isLoading, retry } = useEnrollments(query)
  const pagination = data?.pagination

  function updateQuery(updates: Record<string, string>, resetPage = true): void {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (resetPage && !Object.hasOwn(updates, 'page')) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateQuery({
      course_offering_id: String(formData.get('course_offering_id') ?? '').trim(),
      status: String(formData.get('status') ?? ''),
    })
  }

  function openCreateForm(): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    setIsBulkOpen(false)
    setFormEnrollment(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openBulkPanel(): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    closeForm()
    setIsAssignmentOpen(false)
    setIsBulkOpen(true)
  }

  function openAssignmentPanel(): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    closeForm()
    setIsBulkOpen(false)
    setIsAssignmentOpen(true)
  }

  function handleAssigned(assignedCount: number): void {
    setSuccessMessage(
      `Assigned ${assignedCount} student${assignedCount === 1 ? '' : 's'} to the class group. Missing enrollments will now include them.`,
    )
    setBulkRefreshKey((key) => key + 1)
    retry()
  }

  function handleBulkCompleted(summary: BulkClassEnrollmentConfirmResult): void {
    setSuccessMessage(
      `Enrolled ${summary.class_group.name}: created ${summary.created_count} enrollment${summary.created_count === 1 ? '' : 's'}, skipped ${summary.skipped_count}.`,
    )
    retry()
  }

  function openEditForm(enrollment: Enrollment): void {
    setSuccessMessage(null)
    setPendingAction(null)
    setActionError(null)
    setFormEnrollment(enrollment)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormEnrollment(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  function promptAction(type: 'cancel' | 'delete', enrollment: Enrollment): void {
    setSuccessMessage(null)
    setActionError(null)
    setPendingAction({ type, enrollment })
  }

  async function handleAction(): Promise<void> {
    if (!pendingAction || isActing) return

    setIsActing(true)
    setActionError(null)

    try {
      if (pendingAction.type === 'cancel') {
        await cancelEnrollment(pendingAction.enrollment.id)
      } else {
        await deleteEnrollment(pendingAction.enrollment.id)
      }

      if (formEnrollment?.id === pendingAction.enrollment.id) {
        closeForm()
      }
      
      setSuccessMessage(
        pendingAction.type === 'cancel'
          ? 'Enrollment cancelled successfully.'
          : 'Enrollment deleted successfully.',
      )
      setPendingAction(null)
      retry()
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'The enrollment action could not be completed. Please try again.',
      )
    } finally {
      setIsActing(false)
    }
  }

  /* ---------- Table Columns ---------- */

  const baseColumns: TableColumn<Enrollment>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (enrollment) => (
        <div>
          <p className="font-semibold text-ink">
            {enrollment.student.name ?? 'Student unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.student.email ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course',
      render: (enrollment) => (
        <div>
          <p className="font-medium text-ink">
            {enrollment.course_offering.course.title ?? 'Course unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.course_offering.course.code ?? '—'}
            {enrollment.course_offering.id !== null &&
              ` · Offering #${enrollment.course_offering.id}`}
          </p>
        </div>
      ),
    },
    {
      key: 'class_group',
      header: 'Class group',
      render: (enrollment) => (
        <div>
          <p className="font-medium text-ink">
            {enrollment.course_offering.class_group.name ?? 'Class group unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.course_offering.class_group.code ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'academic_period',
      header: 'Academic period',
      render: (enrollment) => (
        <div>
          <p className="font-medium text-ink">
            {enrollment.course_offering.academic_year ?? '—'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {enrollment.course_offering.term ?? '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (enrollment) => (
        <Badge
          variant={
            enrollment.status === 'enrolled'
              ? 'success'
              : enrollment.status === 'completed'
                ? 'info'
                : 'neutral'
          }
        >
          {enrollment.status}
        </Badge>
      ),
    },
    {
      key: 'dates',
      header: 'Enrollment dates',
      className: 'whitespace-nowrap text-muted',
      render: (enrollment) => (
        <div className="space-y-1 text-xs">
          <p>Enrolled: {formatDate(enrollment.enrolled_at)}</p>
          <p>Created: {formatDate(enrollment.created_at)}</p>
          <p>Updated: {formatDate(enrollment.updated_at)}</p>
        </div>
      ),
    },
  ]

  const columns: TableColumn<Enrollment>[] = canManage
    ? [
        ...baseColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'w-16 text-right',
          render: (enrollment) => {
            const menuItems: ActionMenuItem[] = [
              {
                label: 'Edit',
                icon: <IconEdit />,
                onClick: () => openEditForm(enrollment),
              },
            ]

            if (enrollment.status === 'enrolled') {
              menuItems.push({
                label: 'Cancel enrollment',
                icon: <IconCancel />,
                onClick: () => promptAction('cancel', enrollment),
              })
            }

            menuItems.push({
              label: 'Delete',
              icon: <IconDelete />,
              danger: true,
              onClick: () => promptAction('delete', enrollment),
            })

            return (
              <div className="flex justify-end">
                <ActionMenu items={menuItems} />
              </div>
            )
          },
        },
      ]
    : baseColumns

  return (
    <>
      <PageHeader
        eyebrow="Academic"
        title="Enrollments"
        description="Review student enrollment records by course offering and status."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge variant="neutral">
                {pagination.total} enrollments total
              </Badge>
            )}
            {canManage && (
              <>
                <Button
                  disabled={isActing}
                  type="button"
                  variant="secondary"
                  onClick={openAssignmentPanel}
                >
                  Manage class groups
                </Button>
                <Button
                  disabled={isActing}
                  type="button"
                  variant="secondary"
                  onClick={openBulkPanel}
                >
                  Enroll entire class
                </Button>
                <Button disabled={isActing} type="button" onClick={openCreateForm}>
                  Create enrollment
                </Button>
              </>
            )}
          </div>
        }
      />

      {successMessage && (
        <Alert className="mb-6 flex items-center justify-between gap-3" tone="success">
          <span>{successMessage}</span>
          <button
            aria-label="Dismiss notification"
            className="shrink-0 rounded-control p-1 text-success-700 transition-colors hover:bg-success-100"
            type="button"
            onClick={() => setSuccessMessage(null)}
          >
            <CloseIcon className="size-4" />
          </button>
        </Alert>
      )}

      {canManage && isAssignmentOpen && (
        <ClassGroupAssignmentPanel
          onClose={() => setIsAssignmentOpen(false)}
          onAssigned={handleAssigned}
        />
      )}

      {canManage && isBulkOpen && (
        <BulkClassEnrollmentPanel
          onClose={() => setIsBulkOpen(false)}
          onCompleted={handleBulkCompleted}
          refreshToken={bulkRefreshKey}
        />
      )}

      {canManage && isFormOpen && (
        <EnrollmentForm
          key={formKey}
          enrollment={formEnrollment}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      <Card className="mb-6 p-4 sm:p-5">
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          key={`${courseOfferingId ?? ''}:${status}`}
          onSubmit={handleFilterSubmit}
        >
          <FormField label="Course offering ID" htmlFor="enrollment-course-offering">
            <Input
              autoComplete="off"
              defaultValue={courseOfferingId ?? ''}
              id="enrollment-course-offering"
              min={1}
              name="course_offering_id"
              placeholder="Any course offering"
              step={1}
              type="number"
            />
          </FormField>
          <FormField label="Status" htmlFor="enrollment-status">
            <Select defaultValue={status} id="enrollment-status" name="status">
              <option value="">All statuses</option>
              <option value="enrolled">Enrolled</option>
              <option value="dropped">Dropped</option>
              <option value="completed">Completed</option>
            </Select>
          </FormField>
          <FormField label="Per page" htmlFor="enrollments-per-page">
            <Select
              id="enrollments-per-page"
              value={String(perPage)}
              onChange={(event) =>
                updateQuery({ per_page: event.currentTarget.value })
              }
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-4">
            <Button type="submit" variant="secondary">
              Apply filters
            </Button>
            {(courseOfferingId !== null || status) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  updateQuery({ course_offering_id: '', status: '' })
                }
              >
                Clear filters
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Enrollments could not be loaded"
              description={error}
              onRetry={retry}
            />
          </div>
        ) : data?.data.length === 0 ? (
          <EmptyState
            title="No enrollments found"
            description={
              courseOfferingId !== null || status
                ? 'Try changing or clearing the filters.'
                : 'There are no enrollments to display yet.'
            }
            action={
              courseOfferingId !== null || status ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    updateQuery({ course_offering_id: '', status: '' })
                  }
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : data ? (
          <>
            <DataTable
              caption="Enrollments"
              columns={columns}
              rows={data.data}
              getRowKey={(enrollment) => enrollment.id}
            />
            {pagination && (
              <div className="border-t border-line">
                <Pagination
                  currentPage={pagination.current_page}
                  label="Enrollments pagination"
                  lastPage={pagination.last_page}
                  perPage={pagination.per_page}
                  total={pagination.total}
                  onPageChange={(nextPage) =>
                    updateQuery({ page: String(nextPage) }, false)
                  }
                />
              </div>
            )}
          </>
        ) : null}
      </Card>

      {/* =========================================================
          MODALS
          ========================================================= */}

      <Modal
        open={pendingAction !== null}
        onClose={() => {
          setPendingAction(null)
          setActionError(null)
        }}
        title={pendingAction?.type === 'cancel' ? 'Cancel enrollment' : 'Delete enrollment'}
        footer={
          <>
            <Button
              disabled={isActing}
              type="button"
              variant="secondary"
              onClick={() => {
                setPendingAction(null)
                setActionError(null)
              }}
            >
              Keep enrollment
            </Button>
            <Button
              loading={isActing}
              type="button"
              variant={pendingAction?.type === 'delete' ? 'danger' : 'primary'}
              onClick={() => void handleAction()}
            >
              {pendingAction?.type === 'cancel' ? 'Cancel enrollment' : 'Delete'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted">
            {pendingAction?.type === 'cancel' ? (
              <>
                Are you sure you want to cancel the enrollment for{' '}
                <span className="font-semibold text-ink">
                  {pendingAction.enrollment.student.name ?? 'this student'}
                </span>
                ? The status will change to dropped.
              </>
            ) : (
              <>
                Are you sure you want to delete the enrollment for{' '}
                <span className="font-semibold text-ink">
                  {pendingAction?.enrollment.student.name ?? 'this student'}
                </span>
                ? This action cannot be undone.
              </>
            )}
          </p>
          {actionError && <Alert tone="error">{actionError}</Alert>}
        </div>
      </Modal>
    </>
  )
}