import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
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
import { PageHeader } from '../../../components/ui/PageHeader'
import { Pagination } from '../../../components/ui/Pagination'
import { Select } from '../../../components/ui/Select'
import {
  StatCardSkeleton,
  TableSkeleton,
} from '../../../components/ui/Skeleton'
import { StatCard } from '../../../components/ui/StatCard'
import { CloseIcon } from '../../../components/ui/icons'
import { useAcademicYears } from '../../academic-periods/hooks/useAcademicYears'
import { useAuth } from '../../auth/useAuth'
import {
  deleteCourseOffering,
  removeCourseOfferingTeacher,
} from '../course-offerings-api'
import { CourseOfferingForm } from '../components/CourseOfferingForm'
import { CourseOfferingModal } from '../components/CourseOfferingModal'
import { CourseOfferingTeacherForm } from '../components/CourseOfferingTeacherForm'
import { useCourseOfferings } from '../hooks/useCourseOfferings'
import {
  getCourseOfferingTeacherInitials,
  getCourseOfferingTeacherName,
  getSubjectTeacherMutationError,
} from '../subject-teacher-utils'
import type {
  CourseOffering,
  CourseOfferingsListQuery,
} from '../types'

/* =========================================================
   ACTION MENU COMPONENT (Fixed Positioning)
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
        left: rect.right - 192, // 192px is w-48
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
   ICONS
   ========================================================= */

const IconAssessments = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

const IconGrades = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
  </svg>
)

const IconEdit = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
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

function readPositiveInteger(value: string | null, fallback: number): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
}

function readOptionalPositiveInteger(value: string | null): number | null {
  if (!value) return null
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

function formatStatusLabel(status: string): string {
  if (status === 'active') return 'Active'
  if (status === 'inactive') return 'Inactive'
  return status
}

/* =========================================================
   FILTER COMPONENT
   ========================================================= */

interface AdminAcademicYearFilterProps {
  value: number | null
  onChange: (nextAcademicYearId: string) => void
}

function AdminAcademicYearFilter({
  value,
  onChange,
}: AdminAcademicYearFilterProps) {
  const academicYears = useAcademicYears({ page: 1, perPage: 100 })
  const years = academicYears.data?.academic_years ?? []

  return (
    <FormField htmlFor="course-offerings-academic-year" label="Academic year">
      <Select
        disabled={academicYears.isLoading}
        id="course-offerings-academic-year"
        value={value ? String(value) : ''}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <option value="">
          {academicYears.isLoading ? 'Loading academic years…' : 'All academic years'}
        </option>
        {years.map((year) => (
          <option key={year.id} value={String(year.id)}>
            {year.name}
            {year.is_current ? ' (Current)' : ''}
          </option>
        ))}
      </Select>
    </FormField>
  )
}

/* =========================================================
   MAIN PAGE COMPONENT
   ========================================================= */

export function CourseOfferingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const canManage = user?.role === 'admin'

  const [formKey, setFormKey] = useState(0)
  const [formOffering, setFormOffering] = useState<CourseOffering | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [teacherFormKey, setTeacherFormKey] = useState(0)
  const [teacherFormOfferingId, setTeacherFormOfferingId] = useState<number | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [removeTeacherTarget, setRemoveTeacherTarget] = useState<CourseOffering | null>(null)
  const [removeTeacherError, setRemoveTeacherError] = useState<string | null>(null)
  const [isRemovingTeacher, setIsRemovingTeacher] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CourseOffering | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const academicYearId = canManage
    ? readOptionalPositiveInteger(searchParams.get('academic_year_id'))
    : null
  const page = readPositiveInteger(searchParams.get('page'), 1)
  const perPage = Math.min(
    readPositiveInteger(searchParams.get('per_page'), 10),
    100,
  )
  const query: CourseOfferingsListQuery = { academicYearId, page, perPage }
  
  const { data, error, isLoading, retry } = useCourseOfferings(query)
  
  const offerings = data?.data ?? []
  const pagination = data?.pagination
  const assignedOnPage = offerings.filter((o) => o.teacher !== null).length
  const unassignedOnPage = offerings.length - assignedOnPage
  const hasFilters = academicYearId !== null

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

  function openCreateForm(): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeTeacherForm()
    setFormOffering(null)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function openEditForm(offering: CourseOffering): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeTeacherForm()
    setFormOffering(offering)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormOffering(null)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setSuccessMessage(message)
    closeForm()
    retry()
  }

  function openTeacherForm(offeringId: number): void {
    setSuccessMessage(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setRemoveTeacherTarget(null)
    setRemoveTeacherError(null)
    closeForm()
    setTeacherFormOfferingId(offeringId)
    setTeacherFormKey((key) => key + 1)
  }

  function closeTeacherForm(): void {
    setTeacherFormOfferingId(null)
    setTeacherFormKey((key) => key + 1)
  }

  function handleTeacherSaved(message: string): void {
    setSuccessMessage(message)
    closeTeacherForm()
    retry()
  }

  async function handleRemoveTeacher(): Promise<void> {
    if (!removeTeacherTarget || isRemovingTeacher) return
    setIsRemovingTeacher(true)
    setRemoveTeacherError(null)
    try {
      await removeCourseOfferingTeacher(removeTeacherTarget.id)
      if (teacherFormOfferingId === removeTeacherTarget.id) closeTeacherForm()
      setSuccessMessage('Subject teacher removed from course offering successfully.')
      setRemoveTeacherTarget(null)
      retry()
    } catch (mutationError) {
      setRemoveTeacherError(
        getSubjectTeacherMutationError(
          mutationError,
          'The subject teacher could not be removed. Please try again.',
        ),
      )
    } finally {
      setIsRemovingTeacher(false)
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget || isDeleting) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteCourseOffering(deleteTarget.id)
      if (formOffering?.id === deleteTarget.id) closeForm()
      if (teacherFormOfferingId === deleteTarget.id) closeTeacherForm()
      if (removeTeacherTarget?.id === deleteTarget.id) {
        setRemoveTeacherTarget(null)
        setRemoveTeacherError(null)
      }
      setSuccessMessage('Course offering deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (mutationError) {
      setDeleteError(
        mutationError instanceof Error
          ? mutationError.message
          : 'The course offering could not be deleted. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const baseColumns: TableColumn<CourseOffering>[] = [
    {
      key: 'course',
      header: 'Course',
      render: (offering) => (
        <div className="min-w-44">
          <p className="font-semibold text-ink">
            {offering.course.title ?? 'Course unavailable'}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <span className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink">
              {offering.course.code ?? '—'}
            </span>
            <span>Offering #{offering.id}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'class_group',
      header: 'Class group',
      render: (offering) => (
        <div className="min-w-28">
          <p className="font-medium text-ink">
            {offering.class_group.name ?? 'Class group unavailable'}
          </p>
          <p className="mt-1 text-xs text-muted">{offering.class_group.code ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'academic_period',
      header: 'Academic period',
      className: 'whitespace-nowrap',
      render: (offering) => (
        <div>
          <p className="font-medium text-ink">{offering.academic_year}</p>
          <p className="mt-1 text-xs text-muted">{offering.term ?? 'Full year'}</p>
        </div>
      ),
    },
    {
      key: 'teacher',
      header: 'Subject teacher',
      render: (offering) => {
        if (!offering.teacher) {
          return canManage ? (
            <button
              className="inline-flex min-h-8 items-center gap-1.5 rounded-control border border-dashed border-brand-300 bg-brand-50/60 px-2.5 py-1 text-xs font-medium text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50"
              type="button"
              onClick={() => openTeacherForm(offering.id)}
            >
              <span aria-hidden="true" className="text-sm leading-none">+</span>
              Assign teacher
            </button>
          ) : (
            <Badge variant="neutral">Unassigned</Badge>
          )
        }

        const isTeacherActive = offering.teacher.status === 'active'

        return (
          <div className="flex min-w-52 items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                isTeacherActive
                  ? 'bg-brand-100 text-brand-700'
                  : 'bg-warning-100 text-warning-800'
              }`}
            >
              {getCourseOfferingTeacherInitials(offering.teacher)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate font-medium text-ink">
                  {getCourseOfferingTeacherName(offering.teacher)}
                </p>
                {offering.teacher.status && !isTeacherActive && (
                  <Badge variant="warning">{offering.teacher.status}</Badge>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">
                {offering.teacher.employee_id ?? `Teacher #${offering.teacher.id}`}
                {offering.teacher.email ? ` · ${offering.teacher.email}` : ''}
              </p>
              {canManage && (
                <div className="mt-1.5 flex items-center gap-3 text-xs font-medium">
                  <button
                    className="text-primary transition-colors hover:text-primary-hover hover:underline"
                    type="button"
                    onClick={() => openTeacherForm(offering.id)}
                  >
                    Change
                  </button>
                  <button
                    className="text-danger-600 transition-colors hover:text-danger-700 hover:underline"
                    type="button"
                    onClick={() => {
                      setSuccessMessage(null)
                      setDeleteTarget(null)
                      setDeleteError(null)
                      setRemoveTeacherError(null)
                      setRemoveTeacherTarget(offering)
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      },
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      render: (offering) => (
        <Badge
          variant={
            offering.status === 'active'
              ? 'success'
              : offering.status === 'inactive'
                ? 'neutral'
                : 'info'
          }
        >
          {formatStatusLabel(offering.status)}
        </Badge>
      ),
    },
    {
      key: 'updated_at',
      header: 'Updated',
      className: 'whitespace-nowrap text-muted',
      render: (offering) => formatDate(offering.updated_at),
    },
  ]

  const columns: TableColumn<CourseOffering>[] = canManage
    ? [
        ...baseColumns,
        {
          key: 'actions',
          header: 'Actions',
          className: 'w-16 text-right',
          render: (offering) => {
            const menuItems: ActionMenuItem[] = [
              {
                label: 'Assessments',
                icon: <IconAssessments />,
                onClick: () => navigate(`/assessments?course_offering_id=${offering.id}`),
              },
              {
                label: 'Grades',
                icon: <IconGrades />,
                onClick: () => navigate(`/course-offerings/${offering.id}/grades`),
              },
              {
                label: 'Edit offering',
                icon: <IconEdit />,
                onClick: () => openEditForm(offering),
              },
              {
                label: 'Delete offering',
                icon: <IconDelete />,
                danger: true,
                onClick: () => {
                  setSuccessMessage(null)
                  setRemoveTeacherTarget(null)
                  setRemoveTeacherError(null)
                  setDeleteError(null)
                  setDeleteTarget(offering)
                },
              },
            ]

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
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {pagination && (
              <Badge dot={false} variant="neutral">
                {pagination.total} offerings
              </Badge>
            )}
            {canManage && (
              <Button
                disabled={isDeleting || isRemovingTeacher}
                type="button"
                onClick={openCreateForm}
              >
                <span aria-hidden="true" className="text-base leading-none">+</span>
                New course offering
              </Button>
            )}
          </div>
        }
        description={
          canManage
            ? 'Manage course schedules, class group pairings, and subject teacher assignments.'
            : 'Review the course offerings and teaching schedules assigned to you.'
        }
        eyebrow="Academics"
        title="Course offerings"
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

      {canManage && (
        <section
          aria-label="Course offering summary"
          className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {isLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : data && pagination ? (
            <>
              <StatCard
                detail={hasFilters ? 'Matching the selected academic year' : 'Scheduled across all academic years'}
                label="Total offerings"
                value={String(pagination.total)}
              />
              <StatCard
                detail="Visible offerings with an assigned subject teacher"
                label="Assigned on this page"
                trend={offerings.length > 0 && unassignedOnPage === 0 ? '100% covered' : undefined}
                value={`${assignedOnPage} / ${offerings.length}`}
              />
              <StatCard
                detail={unassignedOnPage > 0 ? 'Use + Assign teacher in the Subject teacher column' : 'Every offering on this page has a subject teacher'}
                label="Unassigned on this page"
                value={String(unassignedOnPage)}
              />
            </>
          ) : null}
        </section>
      )}

      <Card>
        <div className="flex flex-col gap-4 border-b border-line bg-canvas/35 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:max-w-md sm:grid-cols-2">
            {canManage ? (
              <AdminAcademicYearFilter
                value={academicYearId}
                onChange={(nextValue) => updateQuery({ academic_year_id: nextValue })}
              />
            ) : (
              <div>
                <p className="text-sm font-semibold text-ink">Assigned course offerings</p>
                <p className="mt-0.5 text-xs text-muted">Courses you are assigned to teach.</p>
              </div>
            )}

            <FormField htmlFor="course-offerings-per-page" label="Rows per page">
              <Select
                id="course-offerings-per-page"
                value={String(perPage)}
                onChange={(event) => updateQuery({ per_page: event.currentTarget.value })}
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasFilters && (
              <Button
                size="sm"
                type="button"
                variant="ghost"
                onClick={() => updateQuery({ academic_year_id: '' })}
              >
                Clear filter
              </Button>
            )}
            <Button
              disabled={isLoading}
              size="sm"
              type="button"
              variant="secondary"
              onClick={retry}
            >
              Refresh
            </Button>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton columns={canManage ? 7 : 6} rows={5} />
        ) : error ? (
          <div className="p-5">
            <ErrorState description={error} title="Course offerings could not be loaded" onRetry={retry} />
          </div>
        ) : offerings.length === 0 ? (
          <EmptyState
            action={
              hasFilters ? (
                <Button type="button" variant="secondary" onClick={() => updateQuery({ academic_year_id: '' })}>
                  Clear filter
                </Button>
              ) : canManage ? (
                <Button type="button" onClick={openCreateForm}>
                  Create course offering
                </Button>
              ) : undefined
            }
            description={
              hasFilters
                ? 'No course offerings match the selected academic year.'
                : canManage
                  ? 'Create a course offering to pair a course with a class group and assign a subject teacher.'
                  : 'You do not have any course offerings assigned yet.'
            }
            title={hasFilters ? 'No matching course offerings' : 'No course offerings found'}
          />
        ) : (
          <>
            <DataTable
              caption="Course offerings"
              columns={columns}
              getRowKey={(offering) => offering.id}
              rows={offerings}
            />
            {pagination && (
              <div className="border-t border-line">
                <Pagination
                  currentPage={pagination.current_page}
                  label="Course offerings pagination"
                  lastPage={pagination.last_page}
                  perPage={pagination.per_page}
                  total={pagination.total}
                  onPageChange={(nextPage) => updateQuery({ page: String(nextPage) }, false)}
                />
              </div>
            )}
          </>
        )}
      </Card>

      {canManage && isFormOpen && (
        <CourseOfferingForm
          key={formKey}
          offering={formOffering}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      {canManage && teacherFormOfferingId !== null && (
        <CourseOfferingTeacherForm
          key={teacherFormKey}
          offeringId={teacherFormOfferingId}
          onCancel={closeTeacherForm}
          onSaved={handleTeacherSaved}
        />
      )}

      {canManage && removeTeacherTarget && (
        <CourseOfferingModal
          disabled={isRemovingTeacher}
          maxWidthClassName="max-w-md"
          open
          subtitle={`${removeTeacherTarget.course.title ?? 'Course'} (${removeTeacherTarget.course.code ?? '—'}) · ${removeTeacherTarget.class_group.name ?? 'Class group'}`}
          title="Remove subject teacher"
          onClose={() => {
            setRemoveTeacherTarget(null)
            setRemoveTeacherError(null)
          }}
        >
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted">
              Remove{' '}
              <span className="font-semibold text-ink">
                {removeTeacherTarget.teacher
                  ? getCourseOfferingTeacherName(removeTeacherTarget.teacher)
                  : 'the assigned subject teacher'}
              </span>{' '}
              from this course offering? The offering and student enrollments
              will remain intact, and the subject teacher slot will become
              unassigned until you assign someone else.
            </p>

            {removeTeacherError && <Alert tone="error">{removeTeacherError}</Alert>}

            <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
              <Button
                disabled={isRemovingTeacher}
                type="button"
                variant="secondary"
                onClick={() => {
                  setRemoveTeacherTarget(null)
                  setRemoveTeacherError(null)
                }}
              >
                Cancel
              </Button>
              <Button
                loading={isRemovingTeacher}
                type="button"
                variant="danger"
                onClick={handleRemoveTeacher}
              >
                {isRemovingTeacher ? 'Removing…' : 'Remove teacher'}
              </Button>
            </div>
          </div>
        </CourseOfferingModal>
      )}

      {canManage && deleteTarget && (
        <CourseOfferingModal
          disabled={isDeleting}
          maxWidthClassName="max-w-md"
          open
          subtitle={`${deleteTarget.course.title ?? 'Course'} (${deleteTarget.course.code ?? '—'}) · ${deleteTarget.class_group.name ?? 'Class group'}`}
          title="Delete course offering"
          onClose={() => {
            setDeleteTarget(null)
            setDeleteError(null)
          }}
        >
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-ink">
                {deleteTarget.course.title ?? 'this course offering'}
              </span>{' '}
              for{' '}
              <span className="font-semibold text-ink">
                {deleteTarget.class_group.name ?? 'this class group'}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && <Alert tone="error">{deleteError}</Alert>}

            <div className="flex flex-wrap justify-end gap-3 border-t border-line pt-4">
              <Button
                disabled={isDeleting}
                type="button"
                variant="secondary"
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError(null)
                }}
              >
                Cancel
              </Button>
              <Button
                loading={isDeleting}
                type="button"
                variant="danger"
                onClick={handleDelete}
              >
                {isDeleting ? 'Deleting…' : 'Delete offering'}
              </Button>
            </div>
          </div>
        </CourseOfferingModal>
      )}
    </>
  )
}