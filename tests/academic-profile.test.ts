import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildStudentAcademicProfileKey,
  buildStudentAcademicProfilePath,
  buildUpdateAcademicProfileInput,
  canManageAcademicProfile,
  canViewAcademicProfile,
  classifyAcademicProfileError,
  deriveAcademicProfileView,
  formatAcademicDate,
  getAcademicProfileApiError,
  getAcademicProfileErrorMessage,
  getAcademicProfileFormValues,
  getAcademicProfileLoadErrorCopy,
  getAcademicYearDateRange,
  getAcademicYearLabel,
  getCourseOfferingClassCode,
  getCourseOfferingClassLabel,
  getCourseOfferingCourseCode,
  getCourseOfferingCourseLabel,
  getCourseOfferingTermLabel,
  getCurrentClassesForDisplay,
  getEnrollmentStatusLabel,
  getStudentTypeLabel,
  hasCurrentClasses,
  hasCurrentEnrollments,
} from '../src/features/academic-profiles/academic-profile-utils.ts'
import type {
  AcademicProfileRequestState,
  StudentAcademicProfileData,
  UpdateStudentAcademicProfileFormValues,
} from '../src/features/academic-profiles/types.ts'

function profile(
  overrides: Partial<StudentAcademicProfileData> = {},
): StudentAcademicProfileData {
  return {
    student_id: 12,
    admission_number: 'ADM-0012',
    admission_date: '2025-09-01',
    student_type: 'new',
    graduation_date: null,
    current_academic_year: {
      id: 1,
      name: '2025-2026',
      starts_on: '2025-08-01',
      ends_on: '2026-07-31',
    },
    current_classes: [
      { id: 1, name: 'Grade 7A', code: 'G7A' },
      { id: 2, name: 'Grade 7B', code: 'G7B' },
    ],
    enrollment_date: '2025-09-01',
    enrollment_status: 'enrolled',
    current_enrollments: [
      {
        id: 101,
        enrollment_date: '2025-09-01',
        status: 'enrolled',
        course_offering: {
          id: 11,
          academic_year: {
            id: 1,
            name: '2025-2026',
            starts_on: '2025-08-01',
            ends_on: '2026-07-31',
          },
          term: { id: 1, name: 'Term 1' },
          course: { id: 1, title: 'Mathematics', code: 'MATH-101' },
          class_group: { id: 1, name: 'Grade 7A', code: 'G7A' },
        },
      },
    ],
    ...overrides,
  }
}

function formValues(
  overrides: Partial<UpdateStudentAcademicProfileFormValues> = {},
): UpdateStudentAcademicProfileFormValues {
  return {
    admission_date: ' 2024-06-01 ',
    student_type: 'transferred',
    graduation_date: ' ',
    ...overrides,
  }
}

test('academic profile API paths encode student identifiers', () => {
  assert.equal(
    buildStudentAcademicProfilePath(12),
    'students/12/academic-profile',
  )
  assert.equal(
    buildStudentAcademicProfilePath('student/with space'),
    'students/student%2Fwith%20space/academic-profile',
  )
  assert.equal(
    buildStudentAcademicProfileKey(12, 1),
    JSON.stringify(['student-academic-profile', 12, 1]),
  )
})

test('buildUpdateAcademicProfileInput trims dates and clears blank values', () => {
  assert.deepEqual(buildUpdateAcademicProfileInput(formValues()), {
    admission_date: '2024-06-01',
    student_type: 'transferred',
    graduation_date: null,
  })

  assert.deepEqual(
    buildUpdateAcademicProfileInput(
      formValues({
        admission_date: '',
        student_type: '',
        graduation_date: '2030-06-30',
      }),
    ),
    {
      admission_date: null,
      student_type: null,
      graduation_date: '2030-06-30',
    },
  )
})

test('getAcademicProfileFormValues normalizes stored dates for date inputs', () => {
  assert.deepEqual(
    getAcademicProfileFormValues(
      profile({
        admission_date: '2024-06-01T00:00:00.000000Z',
        student_type: 'returning',
        graduation_date: null,
      }),
    ),
    {
      admission_date: '2024-06-01',
      student_type: 'returning',
      graduation_date: '',
    },
  )

  assert.deepEqual(getAcademicProfileFormValues(null), {
    admission_date: '',
    student_type: '',
    graduation_date: '',
  })
})

test('student type and enrollment status labels handle known and empty values', () => {
  assert.equal(getStudentTypeLabel('new'), 'New')
  assert.equal(getStudentTypeLabel('transferred'), 'Transferred')
  assert.equal(getStudentTypeLabel('returning'), 'Returning')
  assert.equal(getStudentTypeLabel('exchange'), 'Exchange')
  assert.equal(getStudentTypeLabel(null), 'Not provided')
  assert.equal(getEnrollmentStatusLabel('enrolled'), 'Enrolled')
  assert.equal(getEnrollmentStatusLabel('dropped'), 'Dropped')
  assert.equal(getEnrollmentStatusLabel(''), 'Not enrolled')
  assert.equal(getEnrollmentStatusLabel(null), 'Not enrolled')
})

test('academic profile displays every current class without selecting one', () => {
  const classes = getCurrentClassesForDisplay(profile())

  assert.deepEqual(
    classes.map((currentClass) => currentClass.label),
    ['Grade 7A', 'Grade 7B'],
  )
  assert.deepEqual(
    classes.map((currentClass) => currentClass.key),
    ['id:1', 'id:2'],
  )
  assert.equal(hasCurrentClasses(profile()), true)
  assert.equal(hasCurrentClasses(profile({ current_classes: [] })), false)
})

test('current class display de-duplicates classes and keeps code-only fallbacks', () => {
  const classes = getCurrentClassesForDisplay(
    profile({
      current_classes: [
        { id: 1, name: 'Grade 7A', code: 'G7A' },
        { id: 1, name: 'Grade 7A', code: 'G7A' },
        { id: null, name: null, code: 'G7C' },
        { id: null, name: '   ', code: null },
      ],
    }),
  )

  assert.deepEqual(classes, [
    { key: 'id:1', id: 1, label: 'Grade 7A', code: 'G7A' },
    { key: 'class:|G7C', id: null, label: 'G7C', code: null },
  ])
})

test('academic year and enrollment display helpers map API values', () => {
  const record = profile()
  const enrollment = record.current_enrollments[0]

  assert.equal(getAcademicYearLabel(record.current_academic_year), '2025-2026')
  assert.equal(
    getAcademicYearDateRange(record.current_academic_year),
    'Aug 1, 2025 – Jul 31, 2026',
  )
  assert.equal(getAcademicYearLabel(null), 'Not available')
  assert.equal(getAcademicYearDateRange(null), null)

  assert.equal(getCourseOfferingCourseLabel(enrollment), 'Mathematics')
  assert.equal(getCourseOfferingCourseCode(enrollment), 'MATH-101')
  assert.equal(getCourseOfferingClassLabel(enrollment), 'Grade 7A')
  assert.equal(getCourseOfferingClassCode(enrollment), 'G7A')
  assert.equal(getCourseOfferingTermLabel(enrollment), 'Term 1')

  const missingReferences = profile({
    current_enrollments: [
      {
        id: 102,
        enrollment_date: '2025-09-01',
        status: 'enrolled',
        course_offering: {
          id: 12,
          academic_year: null,
          term: null,
          course: null,
          class_group: null,
        },
      },
    ],
  })

  assert.equal(
    getCourseOfferingCourseLabel(missingReferences.current_enrollments[0]),
    'Unknown course',
  )
  assert.equal(
    getCourseOfferingCourseCode(missingReferences.current_enrollments[0]),
    null,
  )
  assert.equal(
    getCourseOfferingClassLabel(missingReferences.current_enrollments[0]),
    'Not assigned',
  )
  assert.equal(
    getCourseOfferingTermLabel(missingReferences.current_enrollments[0]),
    'Not provided',
  )
})

test('academic profile view handles loading, empty success, and error states', () => {
  assert.deepEqual(deriveAcademicProfileView(null, 'key', false), {
    data: null,
    errorKind: null,
    errorMessage: null,
    isLoading: false,
  })

  assert.deepEqual(deriveAcademicProfileView(null, 'key', true), {
    data: null,
    errorKind: null,
    errorMessage: null,
    isLoading: true,
  })

  const emptyProfile = profile({
    current_academic_year: null,
    current_classes: [],
    enrollment_date: null,
    enrollment_status: null,
    current_enrollments: [],
  })
  const successState: AcademicProfileRequestState = {
    key: 'key',
    status: 'success',
    data: emptyProfile,
  }
  const successView = deriveAcademicProfileView(successState, 'key', true)

  assert.equal(successView.isLoading, false)
  assert.equal(successView.errorKind, null)
  assert.equal(successView.data?.current_classes.length, 0)
  assert.equal(hasCurrentClasses(successView.data), false)
  assert.equal(hasCurrentEnrollments(successView.data), false)
  assert.equal(hasCurrentEnrollments(profile()), true)

  const errorState: AcademicProfileRequestState = {
    key: 'key',
    status: 'error',
    kind: 'forbidden',
    message: 'Nope',
  }
  assert.deepEqual(deriveAcademicProfileView(errorState, 'key', true), {
    data: null,
    errorKind: 'forbidden',
    errorMessage: 'Nope',
    isLoading: false,
  })

  assert.equal(
    deriveAcademicProfileView(successState, 'other-key', true).isLoading,
    true,
  )
})

test('academic profile permissions allow admin editing and teacher viewing only', () => {
  assert.equal(canViewAcademicProfile('admin'), true)
  assert.equal(canManageAcademicProfile('admin'), true)

  assert.equal(canViewAcademicProfile('teacher'), true)
  assert.equal(canManageAcademicProfile('teacher'), false)

  assert.equal(canViewAcademicProfile('parent'), false)
  assert.equal(canManageAcademicProfile('parent'), false)
  assert.equal(canViewAcademicProfile('user'), false)
  assert.equal(canManageAcademicProfile('user'), false)
  assert.equal(canViewAcademicProfile(null), false)
  assert.equal(canManageAcademicProfile(null), false)
})

test('academic profile errors map statuses and validation messages', () => {
  const validationError = {
    status: 422,
    message: 'The given data was invalid.',
    validationErrors: {
      admission_date: ['Please enter a valid admission date.'],
    },
  }

  assert.deepEqual(getAcademicProfileApiError(validationError), {
    status: 422,
    message: 'The given data was invalid.',
    validationErrors: {
      admission_date: ['Please enter a valid admission date.'],
    },
  })
  assert.equal(classifyAcademicProfileError(401), 'unauthorized')
  assert.equal(classifyAcademicProfileError(403), 'forbidden')
  assert.equal(classifyAcademicProfileError(404), 'not-found')
  assert.equal(classifyAcademicProfileError(422), 'validation')
  assert.equal(classifyAcademicProfileError(500), 'error')

  assert.equal(
    getAcademicProfileErrorMessage(
      validationError,
      'Could not save academic profile.',
    ),
    'Please enter a valid admission date.',
  )
  assert.equal(
    getAcademicProfileErrorMessage(
      { status: 403, message: 'Forbidden' },
      'Could not save academic profile.',
    ),
    'You do not have permission to view or change academic records.',
  )
  assert.equal(
    getAcademicProfileErrorMessage(
      new Error('Network down'),
      'Could not save academic profile.',
    ),
    'Network down',
  )
  assert.equal(
    getAcademicProfileErrorMessage(null, 'Could not save academic profile.'),
    'Could not save academic profile.',
  )

  assert.deepEqual(getAcademicProfileLoadErrorCopy('forbidden'), {
    title: 'Academic profile access denied',
    description:
      'You do not have permission to view this student\'s academic records.',
  })
})

test('academic dates are formatted in UTC without shifting the day', () => {
  assert.equal(formatAcademicDate('2025-09-01'), 'Sep 1, 2025')
  assert.equal(
    formatAcademicDate('2025-09-01T23:30:00.000000Z'),
    'Sep 1, 2025',
  )
  assert.equal(formatAcademicDate(''), 'Not provided')
  assert.equal(formatAcademicDate(null), 'Not provided')
  assert.equal(formatAcademicDate('not-a-date'), 'not-a-date')
  assert.equal(formatAcademicDate('2025-02-31'), '2025-02-31')
})
