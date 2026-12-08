import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildParentAssessmentsKey,
  buildParentAssessmentsPath,
  buildParentCourseOfferingsKey,
  buildParentCourseOfferingsPath,
  buildParentGradesKey,
  buildParentGradesPath,
  formatAssessmentType,
  isParentAssessmentsEmpty,
  isParentCourseOfferingsEmpty,
  isParentGradesEmpty,
  resolveParentChildSelection,
  toParentCourseOfferingView,
  toParentGradeDisplay,
  toParentScoreDisplay,
} from '../src/features/parent-portal/utils.ts'
import type {
  ParentAssessment,
  ParentChild,
  ParentCourseOffering,
  ParentFinalGrade,
} from '../src/features/parent-portal/types.ts'

function child(id: number, name: string): ParentChild {
  return {
    id,
    name,
    student_code: null,
    photo_url: null,
    age: 14,
    status: 'active',
    relationship_type: 'guardian',
    is_primary: false,
    class_group: null,
    academic_year: null,
    enrollment_status: null,
  }
}

function offering(
  overrides: Partial<ParentCourseOffering> = {},
): ParentCourseOffering {
  return {
    enrollment_id: 11,
    enrollment_status: 'enrolled',
    enrolled_at: '2026-09-01',
    course_offering: {
      id: 3,
      academic_year: '2026-2027',
      term: 'Semester 1',
      academic_year_id: 1,
      academic_term_id: 2,
      course: { id: 5, title: 'Mathematics', code: 'MATH-1' },
      class_group: { id: 8, name: 'Grade 9A', code: 'G9A' },
      academic_year_detail: { id: 1, name: '2026-2027' },
      academic_term_detail: { id: 2, name: 'Semester 1' },
    },
    ...overrides,
  };
}

function assessment(
  overrides: Partial<ParentAssessment> = {},
): ParentAssessment {
  return {
    course_offering_id: 3,
    course: { id: 5, title: 'Mathematics', code: 'MATH-1' },
    class_group: { id: 8, name: 'Grade 9A', code: 'G9A' },
    academic_year: '2026-2027',
    term: 'Semester 1',
    assessment: {
      id: 21,
      title: 'Quiz 1',
      type: 'quiz',
      weight: '100.00',
      max_score: '100.00',
      is_automatic: false,
      automatic_source: null,
    },
    score: '80.00',
    ...overrides,
  }
}

function finalGrade(
  overrides: Partial<ParentFinalGrade> = {},
): ParentFinalGrade {
  return {
    course_offering: {
      id: 3,
      academic_year: '2026-2027',
      term: 'Semester 1',
      course: { id: 5, title: 'Mathematics', code: 'MATH-1' },
      class_group: { id: 8, name: 'Grade 9A', code: 'G9A' },
    },
    enrollment_status: 'enrolled',
    final_grade: '85.00',
    is_complete: true,
    missing_assessment_ids: [],
    total_weight: '100.00',
    ...overrides,
  };
}

test('academic performance paths target the parent-scoped endpoints', () => {
  assert.equal(
    buildParentCourseOfferingsPath(7),
    'parent/me/students/7/course-offerings',
  )
  assert.equal(buildParentAssessmentsPath(7), 'parent/me/students/7/assessments')
  assert.equal(
    buildParentGradesPath({ childId: 7, page: 1, perPage: 100 }),
    'parent/me/students/7/grades?page=1&per_page=100',
  )
  assert.equal(
    buildParentGradesPath({ childId: 7, page: 1, perPage: 100, academicYearId: 4 }),
    'parent/me/students/7/grades?page=1&per_page=100&academic_year_id=4',
  )
})

test('switching children changes course offering and assessment keys', () => {
  const baseOfferings = buildParentCourseOfferingsKey(7, 0)
  assert.notEqual(baseOfferings, buildParentCourseOfferingsKey(8, 0))
  assert.notEqual(baseOfferings, buildParentCourseOfferingsKey(7, 1))
  assert.equal(baseOfferings, buildParentCourseOfferingsKey(7, 0))

  const baseAssessments = buildParentAssessmentsKey(7, 0)
  assert.notEqual(baseAssessments, buildParentAssessmentsKey(8, 0))
  assert.notEqual(baseAssessments, buildParentAssessmentsKey(7, 1))

  const baseGrades = buildParentGradesKey(7, undefined, 1, 100, 0)
  assert.notEqual(baseGrades, buildParentGradesKey(8, undefined, 1, 100, 0))
  assert.notEqual(baseGrades, buildParentGradesKey(7, 4, 1, 100, 0))
  assert.notEqual(baseGrades, buildParentGradesKey(7, undefined, 1, 100, 1))
})

test('switching between linked children selects the requested child only', () => {
  const first = child(7, 'Ada')
  const second = child(8, 'Grace')

  assert.equal(resolveParentChildSelection([first, second], 8), second)
  assert.equal(resolveParentChildSelection([first, second], 7), first)
  assert.equal(resolveParentChildSelection([first, second], 999), null)
})

test('course offering view exposes only display fields with safe fallbacks', () => {
  const view = toParentCourseOfferingView(offering())

  assert.deepEqual(view, {
    enrollmentId: 11,
    enrollmentStatus: 'enrolled',
    enrolledAt: '2026-09-01',
    courseTitle: 'Mathematics',
    courseCode: 'MATH-1',
    classGroup: 'Grade 9A',
    academicYear: '2026-2027',
    term: 'Semester 1',
  })
  assert.equal('email' in view, false)

  const missing = toParentCourseOfferingView(
    offering({ course_offering: null, enrolled_at: null }),
  )
  assert.equal(missing.courseTitle, 'Course unavailable')
  assert.equal(missing.courseCode, null)
  assert.equal(missing.classGroup, null)
  assert.equal(missing.enrolledAt, null)
})

test('assessment score display distinguishes a real zero from a missing score', () => {
  const zero = toParentScoreDisplay('0.00')
  assert.deepEqual(zero, {
    value: '0.00',
    isMissing: false,
    label: 'Recorded',
    variant: 'info',
  })

  const missing = toParentScoreDisplay(null)
  assert.deepEqual(missing, {
    value: '—',
    isMissing: true,
    label: 'No score',
    variant: 'neutral',
  })

  assert.equal(toParentScoreDisplay('80.00').value, '80.00')
  assert.equal(assessment({ score: null }).score, null)
})

test('final grade display never renders an incomplete result as zero', () => {
  const zero = toParentGradeDisplay(finalGrade({ final_grade: '0.00' }))
  assert.equal(zero.value, '0.00')
  assert.equal(zero.isComplete, true)
  assert.equal(zero.label, 'Complete')
  assert.equal(zero.variant, 'success')

  const incomplete = toParentGradeDisplay(
    finalGrade({
      final_grade: null,
      is_complete: false,
      missing_assessment_ids: [21, 22],
    }),
  )
  assert.equal(incomplete.value, '—')
  assert.equal(incomplete.isComplete, false)
  assert.equal(incomplete.label, 'Incomplete')
  assert.equal(incomplete.variant, 'warning')
  assert.match(incomplete.detail, /2 assessments still missing/)
  assert.notEqual(incomplete.value, '0.00')

  const complete = toParentGradeDisplay(finalGrade())
  assert.equal(complete.value, '85.00')
  assert.equal(complete.isComplete, true)
})

test('empty helpers detect empty course offerings, assessments, and grades', () => {
  assert.equal(isParentCourseOfferingsEmpty([]), true)
  assert.equal(isParentCourseOfferingsEmpty([offering()]), false)

  assert.equal(isParentAssessmentsEmpty([]), true)
  assert.equal(isParentAssessmentsEmpty([assessment()]), false)

  assert.equal(
    isParentGradesEmpty({
      data: [],
      pagination: { current_page: 1, last_page: 1, per_page: 100, total: 0 },
    }),
    true,
  )
  assert.equal(
    isParentGradesEmpty({
      data: [finalGrade()],
      pagination: { current_page: 1, last_page: 1, per_page: 100, total: 1 },
    }),
    false,
  )
})

test('assessment type labels are capitalised without inventing values', () => {
  assert.equal(formatAssessmentType('quiz'), 'Quiz')
  assert.equal(formatAssessmentType('midterm'), 'Midterm')
  assert.equal(formatAssessmentType(''), 'Assessment')
})