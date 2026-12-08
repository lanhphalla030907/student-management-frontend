export interface TimetableSlot {
  id: number
  day_of_week: number
  day_name: string
  start_time: string
  end_time: string
  room: string | null
  course_offering: {
    id: number
    academic_year: string
    term: string | null
    status: string
    course: {
      id: number
      title: string | null
      code: string | null
    }
    class_group: {
      id: number
      name: string | null
      code: string | null
    }
  }
  teacher: {
    id: number
    employee_id: string | null
    first_name: string | null
    last_name: string | null
    email: string | null
  }
  created_at: string
  updated_at: string
}

export interface TimetableSlotResponse {
  class_group: {
    id: number
    name: string
    code: string
  }
  timetable_slots: TimetableSlot[]
}

export interface ParentChildTimetableResponse {
  student: {
    id: number
    name: string
    student_code: string | null
  }
  class_group: {
    id: number
    name: string | null
    code: string | null
  } | null
  timetable_slots: TimetableSlot[]
}

export interface TimetableSlotInput {
  teacher_id: number
  day_of_week: number
  start_time: string
  end_time: string
  room?: string | null
}

export interface TimetableSlotUpdateInput {
  teacher_id?: number
  day_of_week?: number
  start_time?: string
  end_time?: string
  room?: string | null
}

export interface TimetableSlotFieldErrors {
  [field: string]: string[]
}

export interface ClassGroupOption {
  id: number
  name: string
  code: string
}

export interface CourseOfferingOption {
  id: number
  title: string
  code: string | null
  academic_year: string
  term: string | null
}

export const DAYS_OF_WEEK: ReadonlyArray<{
  value: number
  label: string
}> = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
]

export function dayLabel(dayOfWeek: number): string {
  const day = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek)
  return day ? day.label : String(dayOfWeek)
}
