import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import {
  FormField,
} from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { CloseIcon } from '../../../components/ui/icons'
import { getTeachers } from '../../teachers/teachers-api'
import { getCourseOfferings } from '../../course-offerings/course-offerings-api'
import { createTimetableSlot, updateTimetableSlot } from '../timetable-api'
import type {
  TimetableSlot,
  TimetableSlotInput,
  TimetableSlotUpdateInput,
  CourseOfferingOption,
} from '../types'
import type { Teacher } from '../../teachers/types'

function TeacherOption({ teacher }: { teacher: Teacher }) {
  return (
    <option value={String(teacher.id)}>
      {teacher.first_name} {teacher.last_name} ({teacher.employee_id})
    </option>
  )
}

function CourseOfferingOptionElement({
  offering,
}: {
  offering: CourseOfferingOption
}) {
  return (
    <option value={String(offering.id)}>
      {offering.title} ({offering.code}) - {offering.academic_year} {offering.term ?? ''}
    </option>
  )
}

interface TimetableSlotFormProps {
  open: boolean
  onClose: () => void
  onSave: (slot: TimetableSlot) => void
  slot?: TimetableSlot | null
}

export function TimetableSlotForm({
  open,
  onClose,
  onSave,
  slot,
}: TimetableSlotFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({})
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [courseOfferings, setCourseOfferings] = useState<CourseOfferingOption[]>([])
  const [isEditMode, setIsEditMode] = useState(false)

  const [formData, setFormData] = useState<TimetableSlotInput>({
    teacher_id: 0,
    day_of_week: 1,
    start_time: '08:00',
    end_time: '09:00',
    room: null,
  })

  const [courseOfferingId, setCourseOfferingId] = useState<string>('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (!open) return

    setIsEditMode(!!slot)

    if (slot) {
      setFormData({
        teacher_id: slot.teacher.id,
        day_of_week: slot.day_of_week,
        start_time: slot.start_time,
        end_time: slot.end_time,
        room: slot.room,
      })
      setCourseOfferingId(String(slot.course_offering.id))
    } else {
      setFormData({
        teacher_id: 0,
        day_of_week: 1,
        start_time: '08:00',
        end_time: '09:00',
        room: null,
      })
      setCourseOfferingId('')
    }
    setSubmitError(null)
    setValidationErrors({})

    void getTeachers({ page: 1, perPage: 100, search: '', status: '' }).then(
      (response) => {
        setTeachers(response.teachers)
      },
    )

    void getCourseOfferings({ page: 1, perPage: 100, academicYearId: null }).then(
      (response) => {
        const options: CourseOfferingOption[] = response.data.map((offering) => ({
          id: offering.id,
          title: offering.course.title ?? 'Untitled',
          code: offering.course.code ?? '',
          academic_year: offering.academic_year,
          term: offering.term,
        }))
        setCourseOfferings(options)
      },
    )
  }, [open, slot])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsLoading(true)
    setSubmitError(null)
    setValidationErrors({})

    try {
      if (isEditMode && slot) {
        const input: TimetableSlotUpdateInput = {}
        if (formData.teacher_id) input.teacher_id = formData.teacher_id
        if (formData.day_of_week) input.day_of_week = formData.day_of_week
        if (formData.start_time) input.start_time = formData.start_time
        if (formData.end_time) input.end_time = formData.end_time
        if (formData.room !== undefined) input.room = formData.room ?? null

        const updated = await updateTimetableSlot(slot.id, input)
        onSave(updated)
      } else {
        const parsedTeacherId = Number(formData.teacher_id)
        if (!courseOfferingId || !parsedTeacherId) {
          setSubmitError('Please select a course offering and teacher.')
          setIsLoading(false)
          return
        }

        const input: TimetableSlotInput = {
          teacher_id: parsedTeacherId,
          day_of_week: formData.day_of_week,
          start_time: formData.start_time,
          end_time: formData.end_time,
          room: formData.room ?? null,
        }

        const created = await createTimetableSlot(Number(courseOfferingId), input)
        onSave(created)
      }
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'validationErrors' in error) {
        setValidationErrors((error as { validationErrors: Record<string, string[]> }).validationErrors)
        setSubmitError('Please correct the validation errors below.')
      } else if (error instanceof Error) {
        setSubmitError(error.message)
      } else {
        setSubmitError('Failed to save the timetable slot. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onClose()
  }

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose()
      }}
      className="m-auto w-full max-w-md rounded-xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="text-base font-bold text-ink">
          {isEditMode ? 'Edit timetable slot' : 'Add timetable slot'}
        </h2>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        {submitError && (
          <div className="rounded-control border border-danger-100 bg-danger-50 px-3.5 py-3 text-sm text-danger-700">
            {submitError}
          </div>
        )}
        {!isEditMode && (
          <FormField
            label="Course offering"
            htmlFor="course-offering-id"
            error={validationErrors.course_offering_id?.[0]}
          >
            <Select
              id="course-offering-id"
              value={courseOfferingId}
              onChange={(event) => setCourseOfferingId(event.target.value)}
              invalid={!!validationErrors.course_offering_id}
              required
            >
              <option value="">Select a course offering</option>
              {courseOfferings.map((offering) => (
                <CourseOfferingOptionElement
                  key={offering.id}
                  offering={offering}
                />
              ))}
            </Select>
          </FormField>
        )}
        <FormField
          label="Teacher"
          htmlFor="teacher-id"
          error={validationErrors.teacher_id?.[0]}
        >
          <Select
            id="teacher-id"
            value={String(formData.teacher_id)}
            onChange={(event) =>
              setFormData({ ...formData, teacher_id: Number(event.target.value) })
            }
            invalid={!!validationErrors.teacher_id}
            required
          >
            <option value="">Select a teacher</option>
            {teachers.map((teacher) => (
              <TeacherOption key={teacher.id} teacher={teacher} />
            ))}
          </Select>
        </FormField>
        <FormField
          label="Day of week"
          htmlFor="day-of-week"
          error={validationErrors.day_of_week?.[0]}
        >
          <Select
            id="day-of-week"
            value={String(formData.day_of_week)}
            onChange={(event) =>
              setFormData({ ...formData, day_of_week: Number(event.target.value) })
            }
            invalid={!!validationErrors.day_of_week}
            required
          >
            <option value="1">Monday</option>
            <option value="2">Tuesday</option>
            <option value="3">Wednesday</option>
            <option value="4">Thursday</option>
            <option value="5">Friday</option>
            <option value="6">Saturday</option>
            <option value="7">Sunday</option>
          </Select>
        </FormField>
        <FormField
          label="Start time"
          htmlFor="start-time"
          error={validationErrors.start_time?.[0]}
        >
          <Input
            id="start-time"
            type="time"
            value={formData.start_time}
            onChange={(event) =>
              setFormData({ ...formData, start_time: event.target.value })
            }
            invalid={!!validationErrors.start_time}
            required
          />
        </FormField>
        <FormField
          label="End time"
          htmlFor="end-time"
          error={validationErrors.end_time?.[0]}
        >
          <Input
            id="end-time"
            type="time"
            value={formData.end_time}
            onChange={(event) =>
              setFormData({ ...formData, end_time: event.target.value })
            }
            invalid={!!validationErrors.end_time}
            required
          />
        </FormField>
        <FormField label="Room" htmlFor="room">
          <Input
            id="room"
            value={formData.room ?? ''}
            onChange={(event) =>
              setFormData({ ...formData, room: event.target.value })
            }
            placeholder="e.g. Room 101"
            maxLength={50}
          />
        </FormField>
        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            loading={isLoading}
          >
            {isEditMode ? 'Save changes' : 'Add slot'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
