import assert from 'node:assert/strict'
import test from 'node:test'
import {
  isManualAssessmentType,
  MANUAL_ASSESSMENT_TYPE_OPTIONS,
  MANUAL_ASSESSMENT_TYPES,
} from '../src/features/assessments/assessment-types.ts'

test('MANUAL_ASSESSMENT_TYPE_OPTIONS matches StoreAssessmentRequest allowed types and excludes attendance', () => {
  assert.deepEqual(
    MANUAL_ASSESSMENT_TYPE_OPTIONS.map((option) => option.value),
    ['assignment', 'quiz', 'midterm', 'final', 'participation', 'other'],
  )
  assert.deepEqual(
    MANUAL_ASSESSMENT_TYPES,
    ['assignment', 'quiz', 'midterm', 'final', 'participation', 'other'],
  )
  assert.equal(isManualAssessmentType('attendance'), false)
  assert.equal(isManualAssessmentType(''), false)
})

test('isManualAssessmentType accepts every backend manual assessment type', () => {
  for (const type of ['assignment', 'quiz', 'midterm', 'final', 'participation', 'other']) {
    assert.equal(isManualAssessmentType(type), true)
  }
})
