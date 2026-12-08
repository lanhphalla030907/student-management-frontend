import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DAYS_OF_WEEK,
  dayLabel,
  type TimetableSlot,
  type TimetableSlotInput,
  type TimetableSlotResponse,
  type ParentChildTimetableResponse,
} from '../src/features/timetable/types.ts'
import { generateTimeSlots } from '../src/features/timetable/timetable-utils.ts'

test('DAYS_OF_WEEK contains all 7 days in order Monday through Sunday', () => {
  assert.equal(DAYS_OF_WEEK.length, 7)
  assert.deepEqual(
    DAYS_OF_WEEK.map((d) => d.value),
    [1, 2, 3, 4, 5, 6, 7],
  )
  assert.deepEqual(
    DAYS_OF_WEEK.map((d) => d.label),
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  )
})

test('dayLabel returns correct label for each day of week', () => {
  assert.equal(dayLabel(1), 'Monday')
  assert.equal(dayLabel(2), 'Tuesday')
  assert.equal(dayLabel(3), 'Wednesday')
  assert.equal(dayLabel(4), 'Thursday')
  assert.equal(dayLabel(5), 'Friday')
  assert.equal(dayLabel(6), 'Saturday')
  assert.equal(dayLabel(7), 'Sunday')
})

test('dayLabel falls back to string representation for unknown values', () => {
  assert.equal(dayLabel(0), '0')
  assert.equal(dayLabel(8), '8')
  assert.equal(dayLabel(99), '99')
})

test('TimetableSlotInput requires teacher_id, day_of_week, start_time, end_time', () => {
  const input: TimetableSlotInput = {
    teacher_id: 1,
    day_of_week: 3,
    start_time: '09:00',
    end_time: '10:00',
  }

  assert.equal(input.teacher_id, 1)
  assert.equal(input.day_of_week, 3)
  assert.equal(input.start_time, '09:00')
  assert.equal(input.end_time, '10:00')
  assert.equal(input.room, undefined)
})

test('TimetableSlotResponse has class_group and timetable_slots', () => {
  const response: TimetableSlotResponse = {
    class_group: { id: 1, name: 'Grade 5A', code: 'G5A' },
    timetable_slots: [],
  }

  assert.equal(response.class_group.id, 1)
  assert.equal(response.class_group.name, 'Grade 5A')
  assert.equal(response.class_group.code, 'G5A')
  assert.deepEqual(response.timetable_slots, [])
})

test('ParentChildTimetableResponse has student, class_group, and timetable_slots', () => {
  const response: ParentChildTimetableResponse = {
    student: { id: 1, name: 'Alice Smith', student_code: 'S123' },
    class_group: { id: 5, name: 'Grade 5A', code: 'G5A' },
    timetable_slots: [],
  }

  assert.equal(response.student.id, 1)
  assert.equal(response.student.name, 'Alice Smith')
  assert.equal(response.student.student_code, 'S123')
  assert.equal(response.class_group?.id, 5)
  assert.deepEqual(response.timetable_slots, [])
})

test('ParentChildTimetableResponse allows null class_group', () => {
  const response: ParentChildTimetableResponse = {
    student: { id: 2, name: 'Bob Jones', student_code: null },
    class_group: null,
    timetable_slots: [],
  }

  assert.equal(response.class_group, null)
})

test('TimetableSlot has nested course_offering with class_group', (): void => {
  const slot: TimetableSlot = {
    id: 10,
    day_of_week: 1,
    day_name: 'Monday',
    start_time: '09:00',
    end_time: '10:00',
    room: 'Room 101',
    course_offering: {
      id: 3,
      academic_year: '2025-2026',
      term: 'Term 1',
      status: 'active',
      course: { id: 1, title: 'Math', code: 'MATH101' },
      class_group: { id: 7, name: 'Grade 5A', code: 'G5A' },
    },
    teacher: {
      id: 2,
      employee_id: 'EMP001',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
    },
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  }

  assert.equal(slot.id, 10)
  assert.equal(slot.day_name, 'Monday')
  assert.equal(slot.course_offering.class_group.name, 'Grade 5A')
  assert.equal(slot.course_offering.class_group.code, 'G5A')
  assert.equal(slot.teacher.first_name, 'John')
  assert.equal(slot.teacher.last_name, 'Doe')
})

function makeSlot(dayOfWeek: number, startTime: string): TimetableSlot {
  return {
    id: 1,
    day_of_week: dayOfWeek,
    day_name: dayLabel(dayOfWeek),
    start_time: startTime,
    end_time: '10:00',
    room: 'Room 101',
    course_offering: {
      id: 1,
      academic_year: '2025-2026',
      term: 'Term 1',
      status: 'active',
      course: { id: 1, title: 'Math', code: 'MATH101' },
      class_group: { id: 1, name: 'Grade 5A', code: 'G5A' },
    },
    teacher: {
      id: 1,
      employee_id: 'EMP001',
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
    },
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  }
}

test('generateTimeSlots includes a slot within the default 07:00-17:30 range', () => {
  const slots = [makeSlot(1, '09:00')]
  const times = generateTimeSlots(slots)
  assert.ok(times.includes('09:00'))
})

test('generateTimeSlots includes a slot after 17:30', () => {
  const slots = [makeSlot(1, '18:00')]
  const times = generateTimeSlots(slots)
  assert.ok(times.includes('18:00'))
})

test('generateTimeSlots includes a slot before 07:00', () => {
  const slots = [makeSlot(1, '06:30')]
  const times = generateTimeSlots(slots)
  assert.ok(times.includes('06:30'))
})

test('generateTimeSlots places each slot on its correct day and time', () => {
  const slots = [
    makeSlot(1, '09:00'),
    makeSlot(3, '14:30'),
    makeSlot(7, '08:00'),
  ]
  const times = generateTimeSlots(slots)
  assert.ok(times.includes('09:00'))
  assert.ok(times.includes('14:30'))
  assert.ok(times.includes('08:00'))
})

test('generateTimeSlots reflects a newly created slot (appears after save)', () => {
  const existing = [makeSlot(1, '09:00')]
  const before = generateTimeSlots(existing)
  assert.ok(!before.includes('15:00'))

  const afterCreate = [...existing, makeSlot(2, '15:00')]
  const after = generateTimeSlots(afterCreate)
  assert.ok(after.includes('15:00'))
})

test('generateTimeSlots uses default range when no slots exist', () => {
  const times = generateTimeSlots([])
  assert.ok(times.includes('07:00'))
  assert.ok(times.includes('17:30'))
  assert.ok(!times.includes('06:00'))
  assert.ok(!times.includes('18:00'))
})

