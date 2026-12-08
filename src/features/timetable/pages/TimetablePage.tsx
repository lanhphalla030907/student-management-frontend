import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { Alert, ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { Card } from '../../../components/ui/Card'
import { getClassGroups } from '../../class-groups/class-groups-api'
import { getParentChildren } from '../../parent-portal/parent-portal-api'
import {
  useClassGroupTimetable,
  useTeacherTimetable,
  useParentChildTimetable,
} from '../hooks/useTimetable'
import { deleteTimetableSlot } from '../timetable-api'
import { TimetableGrid } from '../components/TimetableGrid'
import { TimetableSlotForm } from '../components/TimetableSlotForm'
import { useAuth } from '../../auth/useAuth'
import type { ClassGroup } from '../../class-groups/types'
import { dayLabel, type TimetableSlot } from '../types'

type TimetableViewMode = 'admin' | 'teacher' | 'parent'

export function TimetablePage() {
  const { user } = useAuth()
  const role = user?.role ?? null
  const isAdmin = role === 'admin'
  const isTeacher = role === 'teacher'
  const isParent = role === 'parent'

  /* ---------- Admin state ---------- */
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([])
  const [isLoadingClassGroups, setIsLoadingClassGroups] = useState(false)
  const [classGroupsError, setClassGroupsError] = useState<string | null>(null)
  const [selectedClassGroupId, setSelectedClassGroupId] = useState<number | null>(null)

  /* ---------- Teacher state ---------- */
  const teacherId = user?.teacher_id ?? null

  /* ---------- Parent state ---------- */
  const [children, setChildren] = useState<{
    id: number
    name: string
    student_code: string | null
    class_group: { id: number; name: string | null; code: string | null } | null
  }[]>([])
  const [isLoadingChildren, setIsLoadingChildren] = useState(false)
  const [childrenError, setChildrenError] = useState<string | null>(null)
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null)

  /* ---------- Form / delete state ---------- */
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editSlot, setEditSlot] = useState<TimetableSlot | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number
    day_of_week: number
    start_time: string
  } | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  /* ---------- Fetch Admin Data ---------- */
  useEffect(() => {
    if (!isAdmin) return
    setIsLoadingClassGroups(true)
    setClassGroupsError(null)
    void getClassGroups({ page: 1, perPage: 100, academicYearId: null }).then(
      (response) => {
        setClassGroups(response.data)
        setIsLoadingClassGroups(false)
      },
      (error: unknown) => {
        setClassGroupsError(error instanceof Error ? error.message : 'Failed to load class groups.')
        setIsLoadingClassGroups(false)
      },
    )
  }, [isAdmin])

  /* ---------- Fetch Parent Data ---------- */
  useEffect(() => {
    if (!isParent) return
    setIsLoadingChildren(true)
    setChildrenError(null)
    void getParentChildren(1, 100).then(
      (response) => {
        setChildren(
          response.students.map((child) => ({
            id: child.id,
            name: child.name,
            student_code: child.student_code,
            class_group: child.class_group,
          })),
        )
        setIsLoadingChildren(false)
      },
      (error: unknown) => {
        setChildrenError(error instanceof Error ? error.message : 'Failed to load children.')
        setIsLoadingChildren(false)
      },
    )
  }, [isParent])

  /* ---------- Timetable Hooks ---------- */
  const adminTimetable = useClassGroupTimetable(
    selectedClassGroupId,
    { enabled: isAdmin && selectedClassGroupId !== null },
  )
  const teacherTimetable = useTeacherTimetable(teacherId, {
    enabled: isTeacher && teacherId !== null,
  })
  const parentTimetable = useParentChildTimetable(selectedChildId, {
    enabled: isParent && selectedChildId !== null,
  })

  const isLoading =
    (isAdmin && (isLoadingClassGroups || adminTimetable.isLoading)) ||
    (isTeacher && teacherTimetable.isLoading) ||
    (isParent && (isLoadingChildren || parentTimetable.isLoading))

  const error =
    (isAdmin && (classGroupsError || adminTimetable.error)) ||
    (isTeacher && teacherTimetable.error) ||
    (isParent && (childrenError || parentTimetable.error))

  const retry = useCallback(() => {
    adminTimetable.retry()
    teacherTimetable.retry()
    parentTimetable.retry()
    if (isAdmin) {
      setIsLoadingClassGroups(true)
      setClassGroupsError(null)
      void getClassGroups({ page: 1, perPage: 100, academicYearId: null }).then(
        (response) => { setClassGroups(response.data); setIsLoadingClassGroups(false) },
        (error: unknown) => { setClassGroupsError(error instanceof Error ? error.message : 'Failed to load class groups.'); setIsLoadingClassGroups(false) },
      )
    }
    if (isParent) {
      setIsLoadingChildren(true)
      setChildrenError(null)
      void getParentChildren(1, 100).then(
        (response) => {
          setChildren(response.students.map((child) => ({
            id: child.id, name: child.name, student_code: child.student_code, class_group: child.class_group,
          })))
          setIsLoadingChildren(false)
        },
        (error: unknown) => { setChildrenError(error instanceof Error ? error.message : 'Failed to load children.'); setIsLoadingChildren(false) },
      )
    }
  }, [isAdmin, isParent, adminTimetable, teacherTimetable, parentTimetable])

  const timetableSlots =
    (isAdmin && adminTimetable.data?.timetable_slots) ||
    (isTeacher && teacherTimetable.data?.timetable_slots) ||
    (isParent && parentTimetable.data?.timetable_slots) ||
    []

  const viewMode: TimetableViewMode = isAdmin ? 'admin' : isTeacher ? 'teacher' : 'parent'
  const canManage = isAdmin

  /* ---------- Handlers ---------- */
  const handleAddSlot = useCallback(() => {
    setEditSlot(null)
    setIsFormOpen(true)
  }, [])

  const handleEditSlot = useCallback((slot: TimetableSlot) => {
    setEditSlot(slot)
    setIsFormOpen(true)
  }, [])

  const handleDeleteSlot = useCallback((slot: { id: number; day_of_week: number; start_time: string }) => {
    setDeleteTarget(slot)
  }, [])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    setDeleteError(null)
    try {
      await deleteTimetableSlot(deleteTarget.id)
      setSuccessMessage('Timetable slot deleted successfully.')
      setDeleteTarget(null)
      retry()
    } catch (error: unknown) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete the timetable slot.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = useCallback(() => {
    setEditSlot(null)
    setIsFormOpen(false)
    setSuccessMessage(editSlot ? 'Timetable slot updated successfully.' : 'Timetable slot added successfully.')
    retry()
  }, [editSlot, retry])

  const handleClassGroupChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(event.target.value)
    setSelectedClassGroupId(id === 0 ? null : id)
    setEditSlot(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setSuccessMessage(null)
  }

  const handleChildChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(event.target.value)
    setSelectedChildId(id === 0 ? null : id)
    setEditSlot(null)
    setDeleteTarget(null)
    setDeleteError(null)
    setSuccessMessage(null)
  }

  /* ---------- Determine Page Header Context ---------- */
  let pageTitle = 'Timetable'
  let pageDescription = ''
  let headerInfo: string | null = null

  if (isAdmin) {
    const group = classGroups.find((g) => g.id === selectedClassGroupId)
    pageTitle = 'Timetable Management'
    pageDescription = group ? `Weekly timetable for ${group.name}.` : 'Select a class group to begin managing schedules.'
    headerInfo = group ? `${group.name} (${group.code})` : null
  } else if (isTeacher) {
    pageTitle = 'My Timetable'
    pageDescription = 'Weekly timetable across all classes you teach.'
  } else if (isParent) {
    const child = children.find((c) => c.id === selectedChildId)
    const classGroup = child?.class_group
    pageTitle = 'Child Timetable'
    pageDescription = child ? `Weekly timetable for ${child.name}.` : 'Select a child to view their class timetable.'
    if (classGroup) {
      headerInfo = `Class: ${classGroup.name} (${classGroup.code})`
    }
  }

  /* ---------- Render States ---------- */
  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <PageHeader title={pageTitle} description={pageDescription} />
        <Card className="p-12"><LoadingState label="Loading timetable…" /></Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <PageHeader title={pageTitle} description={pageDescription} />
        <Card className="p-8">
          <ErrorState title="Unable to load timetable" description={error} onRetry={retry} />
        </Card>
      </div>
    )
  }

  if (isTeacher && teacherId === null) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <PageHeader title="My Timetable" description="Weekly timetable." />
        <Card className="p-8">
          <ErrorState title="No teacher record" description="Your account is not linked to a teacher record. Please contact an administrator." onRetry={retry} />
        </Card>
      </div>
    )
  }

  if (isParent && children.length === 0 && !isLoadingChildren) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <PageHeader title="Child Timetable" description="Weekly timetable." />
        <Card className="p-8">
          <ErrorState title="No linked children" description="You are not linked to any students. Please contact an administrator." onRetry={retry} />
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title={pageTitle}
        description={pageDescription}
        actions={
          canManage && selectedClassGroupId !== null && (
            <Button onClick={handleAddSlot}>
              Add Timetable Slot
            </Button>
          )
        }
      />

      {/* --- Context / Filter Bar --- */}
      {(isAdmin || isParent) && (
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-bold text-ink">
                {isAdmin ? 'Select Class Group' : 'Select Child'}
              </label>
              <p className="text-xs text-muted">
                {isAdmin ? 'Choose a class group to manage its schedule.' : 'Choose a child to view their class schedule.'}
              </p>
            </div>
            
            <div className="w-full sm:w-72">
              {isAdmin ? (
                <Select value={selectedClassGroupId ?? 0} onChange={handleClassGroupChange}>
                  <option value="0">Select a class group</option>
                  {classGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name} ({group.code})
                    </option>
                  ))}
                </Select>
              ) : (
                <Select value={selectedChildId ?? 0} onChange={handleChildChange}>
                  <option value="0">Select a child</option>
                  {children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name} ({child.student_code ?? '—'})
                    </option>
                  ))}
                </Select>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* --- Header Info Badge --- */}
      {headerInfo && (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-canvas border border-line px-2.5 py-1 text-xs font-semibold text-muted">
            {headerInfo}
          </span>
        </div>
      )}

      {/* --- Feedback Alerts --- */}
      {successMessage && (
        <Alert className="mb-6 flex items-center justify-between gap-3" tone="success">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-success-700 hover:text-success-800">✕</button>
        </Alert>
      )}

      {deleteTarget && canManage && (
        <Alert className="mb-6" tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-warning-800">Delete timetable slot?</p>
              <p className="mt-1 text-xs text-warning-700">
                {dayLabel(deleteTarget.day_of_week)} at {deleteTarget.start_time}
              </p>
              {deleteError && <p className="mt-2 text-xs font-semibold text-danger-600">{deleteError}</p>}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button loading={isDeleting} size="sm" type="button" variant="danger" onClick={() => void handleDeleteConfirm()}>
                {isDeleting ? 'Deleting…' : 'Delete'}
              </Button>
              <Button disabled={isDeleting} size="sm" type="button" variant="secondary" onClick={() => { setDeleteTarget(null); setDeleteError(null) }}>
                Cancel
              </Button>
            </div>
          </div>
        </Alert>
      )}

      {/* --- Main Timetable Content --- */}
      {isAdmin && selectedClassGroupId === null ? (
        <Card className="border-dashed p-12">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-ink">No class group selected</h3>
            <p className="mt-1 text-sm text-muted">Choose a class group from the filter above to view and manage its timetable.</p>
          </div>
        </Card>
      ) : isParent && selectedChildId === null ? (
        <Card className="border-dashed p-12">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-ink">No child selected</h3>
            <p className="mt-1 text-sm text-muted">Choose a child from the filter above to view their class timetable.</p>
          </div>
        </Card>
      ) : (
        <TimetableGrid
          slots={timetableSlots}
          onEditSlot={canManage ? handleEditSlot : undefined}
          onDeleteSlot={canManage ? handleDeleteSlot : undefined}
          onAddSlot={canManage ? handleAddSlot : undefined}
          emptyMessage={
            viewMode === 'parent'
              ? 'No timetable slots scheduled for this child\'s class.'
              : viewMode === 'teacher'
                ? 'No timetable slots assigned to you.'
                : 'No timetable slots scheduled for this class group. Click \'Add Timetable Slot\' to create one.'
          }
        />
      )}

      {/* --- Slot Form --- */}
      {isFormOpen && canManage && (
        <TimetableSlotForm
          open={true}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
          slot={editSlot ?? undefined}
        />
      )}
    </div>
  )
}