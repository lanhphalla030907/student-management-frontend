import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError } from '../../../lib/api-client'
import { isApiStatusError } from '../../auth/auth-errors'
import {
  buildDailySummaryKey,
  clearSavedStudentDrafts,
  clearUpdatedEditDraft,
  type DailySummaryState,
  deriveDailySummaryView,
  type DraftState,
  isClassGroupActive,
  resolveInitialClassGroupId,
} from '../attendance-utils'
import {
  getClassGroupAttendance,
  getClassGroupDailySummary,
  getTeacherClassGroups,
  recordClassGroupAttendance,
  updateAttendance,
} from '../attendance-api'
import type { ClassGroup } from '../../class-groups/types'
import type {
  AttendanceDraft,
  AttendanceRecordInput,
  AttendanceRosterItem,
  AttendanceRosterResponse,
  AttendanceStatus,
} from '../types'

const ROSTER_PER_PAGE = 100

type ClassGroupsState =
  | { key: string; status: 'success'; data: ClassGroup[] }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden' }

type RosterState =
  | { key: string; status: 'success'; response: AttendanceRosterResponse }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'forbidden'; message: string }

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The attendance data could not be loaded. Please try again.'
}

function getSaveErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError) {
    const validationMessages = Object.values(error.validationErrors).flat()
    return [...new Set([error.message, ...validationMessages])]
  }

  return [getErrorMessage(error)]
}

function getLocalDate(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

async function loadTeacherClassGroups(signal: AbortSignal): Promise<ClassGroup[]> {
  const perPage = 100
  const firstPage = await getTeacherClassGroups(
    { page: 1, perPage },
    signal,
  )
  const classGroups = [...firstPage.data]

  for (let page = 2; page <= firstPage.pagination.last_page; page += 1) {
    const response = await getTeacherClassGroups({ page, perPage }, signal)
    classGroups.push(...response.data)
  }

  return classGroups
}

export function useAttendance({
  dailyEnabled = true,
}: {
  dailyEnabled?: boolean
} = {}) {
  const [classGroupsRetryCount, setClassGroupsRetryCount] = useState(0)
  const [classGroupsState, setClassGroupsState] =
    useState<ClassGroupsState | null>(null)
  const [selectedClassGroupId, setSelectedClassGroupId] = useState('')
  const [attendanceDate, setAttendanceDate] = useState(getLocalDate)
  const [today] = useState(getLocalDate)
  const [rosterPage, setRosterPage] = useState(1)
  const [rosterRetryCount, setRosterRetryCount] = useState(0)
  const [rosterState, setRosterState] = useState<RosterState | null>(null)
  const [summaryRetryCount, setSummaryRetryCount] = useState(0)
  const [summaryState, setSummaryState] = useState<DailySummaryState | null>(null)
  const [draftState, setDraftState] = useState<DraftState>({
    scope: '',
    values: {},
  })
  const [editState, setEditState] = useState<DraftState>({
    scope: '',
    values: {},
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saveErrors, setSaveErrors] = useState<string[] | null>(null)
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null)
  const [mutationForbidden, setMutationForbidden] = useState(false)

  const classGroupsKey = String(classGroupsRetryCount)

  useEffect(() => {
    const controller = new AbortController()

    async function loadClassGroups() {
      try {
        const data = await loadTeacherClassGroups(controller.signal)
        if (controller.signal.aborted) {
          return
        }

        setClassGroupsState({
          key: classGroupsKey,
          status: 'success',
          data,
        })
        setSelectedClassGroupId((currentId) =>
          resolveInitialClassGroupId(data, currentId),
        )
      } catch (error) {
        if (!controller.signal.aborted) {
          setClassGroupsState(
            isApiStatusError(error, 403)
              ? { key: classGroupsKey, status: 'forbidden' }
              : {
                  key: classGroupsKey,
                  status: 'error',
                  message: getErrorMessage(error),
                },
          )
        }
      }
    }

    void loadClassGroups()

    return () => controller.abort()
  }, [classGroupsKey])

  const currentClassGroupsState =
    classGroupsState?.key === classGroupsKey ? classGroupsState : null
  const classGroups =
    currentClassGroupsState?.status === 'success'
      ? currentClassGroupsState.data
      : null
  const classGroupsError =
    currentClassGroupsState?.status === 'error'
      ? currentClassGroupsState.message
      : null
  const classGroupsForbidden = currentClassGroupsState?.status === 'forbidden'
  const isLoadingClassGroups = currentClassGroupsState === null

  const classGroupIdNumber = Number(selectedClassGroupId)
  const classGroupId =
    Number.isInteger(classGroupIdNumber) && classGroupIdNumber > 0
      ? classGroupIdNumber
      : null
  const rosterKey = JSON.stringify([
    classGroupId,
    attendanceDate,
    rosterPage,
    rosterRetryCount,
  ])

  useEffect(() => {
    if (!dailyEnabled || classGroupId === null || !attendanceDate) {
      return
    }

    const controller = new AbortController()

    void getClassGroupAttendance(
      {
        classGroupId,
        date: attendanceDate,
        page: rosterPage,
        perPage: ROSTER_PER_PAGE,
      },
      controller.signal,
    ).then(
      (response) => {
        if (!controller.signal.aborted) {
          setRosterState({ key: rosterKey, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setRosterState(
            isApiStatusError(error, 403)
              ? {
                  key: rosterKey,
                  status: 'forbidden',
                  message: getErrorMessage(error),
                }
              : {
                  key: rosterKey,
                  status: 'error',
                  message: getErrorMessage(error),
                },
          )
        }
      },
    )

    return () => controller.abort()
  }, [attendanceDate, classGroupId, dailyEnabled, rosterKey, rosterPage])

  const summaryKey = buildDailySummaryKey(
    classGroupId,
    attendanceDate,
    summaryRetryCount,
  )

  useEffect(() => {
    if (!dailyEnabled || classGroupId === null || !attendanceDate) {
      return
    }

    const controller = new AbortController()

    void getClassGroupDailySummary(
      {
        classGroupId,
        date: attendanceDate,
      },
      controller.signal,
    ).then(
      (response) => {
        if (!controller.signal.aborted) {
          setSummaryState({ key: summaryKey, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setSummaryState(
            isApiStatusError(error, 403)
              ? {
                  key: summaryKey,
                  status: 'forbidden',
                  message: getErrorMessage(error),
                }
              : {
                  key: summaryKey,
                  status: 'error',
                  message: getErrorMessage(error),
                },
          )
        }
      },
    )

    return () => controller.abort()
  }, [attendanceDate, classGroupId, dailyEnabled, summaryKey])

  const hasContext =
    dailyEnabled && classGroupId !== null && Boolean(attendanceDate)
  const currentRosterState = rosterState?.key === rosterKey ? rosterState : null
  const roster =
    currentRosterState?.status === 'success'
      ? currentRosterState.response
      : null
  const rosterError =
    currentRosterState?.status === 'error'
      ? currentRosterState.message
      : null
  const rosterForbidden = currentRosterState?.status === 'forbidden'
  const rosterForbiddenMessage =
    currentRosterState?.status === 'forbidden'
      ? currentRosterState.message
      : null
  const isLoadingRoster = hasContext && currentRosterState === null
  const {
    dailySummary,
    summaryError,
    summaryForbidden,
    summaryForbiddenMessage,
    isLoadingSummary,
  } = deriveDailySummaryView(summaryState, summaryKey, hasContext)
  const selectedClassGroup = useMemo(
    () =>
      classGroups?.find(
        (group) => String(group.id) === selectedClassGroupId,
      ) ?? null,
    [classGroups, selectedClassGroupId],
  )
  const isSelectedClassGroupActive = isClassGroupActive(selectedClassGroup)
  const draftScope = `${classGroupId ?? ''}:${attendanceDate}`
  const drafts = useMemo(
    () => (draftState.scope === draftScope ? draftState.values : {}),
    [draftScope, draftState],
  )
  const editDrafts = useMemo(
    () => (editState.scope === draftScope ? editState.values : {}),
    [draftScope, editState],
  )
  const isForbidden = classGroupsForbidden

  const retryClassGroups = useCallback(() => {
    setMutationForbidden(false)
    setClassGroupsRetryCount((count) => count + 1)
  }, [])

  const retryRoster = useCallback(() => {
    setMutationForbidden(false)
    setRosterRetryCount((count) => count + 1)
    setSummaryRetryCount((count) => count + 1)
  }, [])

  const retrySummary = useCallback(() => {
    setMutationForbidden(false)
    setSummaryRetryCount((count) => count + 1)
  }, [])

  const selectClassGroup = useCallback((value: string) => {
    setSelectedClassGroupId(value)
    setRosterPage(1)
    setSaveErrors(null)
    setSaveSuccess(null)
    setMutationForbidden(false)
  }, [])

  const selectAttendanceDate = useCallback((value: string) => {
    setAttendanceDate(value)
    setRosterPage(1)
    setSaveErrors(null)
    setSaveSuccess(null)
    setMutationForbidden(false)
  }, [])

  const resetFilters = useCallback(() => {
    setSelectedClassGroupId('')
    setAttendanceDate('')
    setRosterPage(1)
    setSaveErrors(null)
    setSaveSuccess(null)
    setMutationForbidden(false)
  }, [])

  const changeRosterPage = useCallback((page: number) => {
    setRosterPage(page)
    setSaveErrors(null)
    setSaveSuccess(null)
    setMutationForbidden(false)
  }, [])

  const updateDraft = useCallback(
    (studentId: number, updates: Partial<AttendanceDraft>) => {
      setDraftState((current) => {
        const values = current.scope === draftScope ? current.values : {}
        const previous = values[studentId] ?? { status: '', note: '' }

        return {
          scope: draftScope,
          values: {
            ...values,
            [studentId]: { ...previous, ...updates },
          },
        }
      })
      setSaveErrors(null)
      setSaveSuccess(null)
    },
    [draftScope],
  )

  const setStudentStatus = useCallback(
    (studentId: number, status: AttendanceStatus | '') => {
      updateDraft(studentId, { status })
    },
    [updateDraft],
  )

  const setStudentNote = useCallback(
    (studentId: number, note: string) => {
      updateDraft(studentId, { note })
    },
    [updateDraft],
  )

  const updateExistingDraft = useCallback(
    (attendanceId: number, updates: Partial<AttendanceDraft>) => {
      setEditState((current) => {
        const values = current.scope === draftScope ? current.values : {}
        const previous = values[attendanceId] ?? { status: '', note: '' }

        return {
          scope: draftScope,
          values: {
            ...values,
            [attendanceId]: { ...previous, ...updates },
          },
        }
      })
      setSaveErrors(null)
      setSaveSuccess(null)
      setMutationForbidden(false)
    },
    [draftScope],
  )

  const setExistingStatus = useCallback(
    (attendanceId: number, status: AttendanceStatus) => {
      updateExistingDraft(attendanceId, { status })
    },
    [updateExistingDraft],
  )

  const setExistingNote = useCallback(
    (attendanceId: number, note: string) => {
      updateExistingDraft(attendanceId, { note })
    },
    [updateExistingDraft],
  )

  const unrecordedStudents = useMemo(
    () => roster?.students.filter((item) => item.attendance === null) ?? [],
    [roster],
  )
  const canSave =
    isSelectedClassGroupActive &&
    unrecordedStudents.length > 0 &&
    unrecordedStudents.every((item) => Boolean(drafts[item.student.id]?.status))

  const saveCurrentPage = useCallback(async () => {
    if (classGroupId === null || roster === null || isSaving) {
      return
    }

    if (!isSelectedClassGroupActive) {
      setSaveErrors(['Attendance cannot be recorded for an inactive class group.'])
      return
    }

    if (unrecordedStudents.length === 0) {
      return
    }

    const records: AttendanceRecordInput[] = []
    for (const item of unrecordedStudents) {
      const draft = drafts[item.student.id]
      if (!draft?.status) {
        setSaveErrors([
          'Choose an attendance status for every unrecorded student on this page.',
        ])
        return
      }

      records.push({
        student_id: item.student.id,
        status: draft.status,
        ...(draft.note.trim() ? { note: draft.note.trim() } : {}),
      })
    }

    setIsSaving(true)
    setSaveErrors(null)
    setSaveSuccess(null)
    setMutationForbidden(false)

    try {
      await recordClassGroupAttendance(classGroupId, {
        attendance_date: attendanceDate,
        records,
      })
      setDraftState((current) =>
        clearSavedStudentDrafts(
          current,
          draftScope,
          records.map((record) => record.student_id),
        ),
      )
      setSaveSuccess(
        `Attendance saved for ${records.length} ${
          records.length === 1 ? 'student' : 'students'
        }.`,
      )
      setRosterRetryCount((count) => count + 1)
      setSummaryRetryCount((count) => count + 1)
    } catch (error) {
      if (isApiStatusError(error, 403)) {
        setMutationForbidden(true)
      }
      setSaveErrors(getSaveErrorMessages(error))
    } finally {
      setIsSaving(false)
    }
  }, [
    attendanceDate,
    classGroupId,
    draftScope,
    drafts,
    isSaving,
    isSelectedClassGroupActive,
    roster,
    unrecordedStudents,
  ])

  const saveExistingRecord = useCallback(
    async (item: AttendanceRosterItem) => {
      const attendanceRecord = item.attendance
      if (!attendanceRecord || isSaving) {
        return
      }

      if (!isSelectedClassGroupActive) {
        setSaveErrors([
          'Historical attendance for an inactive class group is read-only.',
        ])
        return
      }

      const draft = editDrafts[attendanceRecord.id] ?? {
        status: attendanceRecord.status,
        note: attendanceRecord.note ?? '',
      }
      if (!draft.status) {
        setSaveErrors([
          'Choose an attendance status before updating this record.',
        ])
        return
      }

      setIsSaving(true)
      setSaveErrors(null)
      setSaveSuccess(null)
      setMutationForbidden(false)

      try {
        await updateAttendance(attendanceRecord.id, {
          status: draft.status,
          note: draft.note.trim() ? draft.note.trim() : null,
        })
        setEditState((current) =>
          clearUpdatedEditDraft(current, draftScope, attendanceRecord.id),
        )
        setSaveSuccess(`Attendance updated for ${item.student.name}.`)
        setRosterRetryCount((count) => count + 1)
        setSummaryRetryCount((count) => count + 1)
      } catch (error) {
        if (isApiStatusError(error, 403)) {
          setMutationForbidden(true)
        }
        setSaveErrors(getSaveErrorMessages(error))
      } finally {
        setIsSaving(false)
      }
    },
    [draftScope, editDrafts, isSaving, isSelectedClassGroupActive],
  )

  return {
    classGroups,
    classGroupsError,
    classGroupsForbidden,
    isLoadingClassGroups,
    retryClassGroups,
    selectedClassGroupId,
    selectedClassGroup,
    isSelectedClassGroupActive,
    selectClassGroup,
    attendanceDate,
    today,
    selectAttendanceDate,
    resetFilters,
    roster,
    rosterError,
    rosterForbidden,
    rosterForbiddenMessage,
    isLoadingRoster,
    retryRoster,
    dailySummary,
    summaryError,
    summaryForbidden,
    summaryForbiddenMessage,
    isLoadingSummary,
    retrySummary,
    isForbidden,
    mutationForbidden,
    rosterPage,
    changeRosterPage,
    drafts,
    setStudentStatus,
    setStudentNote,
    editDrafts,
    setExistingStatus,
    setExistingNote,
    unrecordedStudentCount: unrecordedStudents.length,
    canSave,
    saveCurrentPage,
    saveExistingRecord,
    isSaving,
    saveErrors,
    saveSuccess,
  }
}
