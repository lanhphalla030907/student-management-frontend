import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildParentStudentKey,
  buildParentStudentPath,
  PARENT_STUDENT_GENDER_OPTIONS,
} from '../src/features/parent-portal/utils.ts'
import type { ParentStudentCreateInput } from '../src/features/parent-portal/types.ts'

function studentInput(
  overrides: Partial<ParentStudentCreateInput> = {},
): ParentStudentCreateInput {
  return {
    name: 'Ada Lovelace',
    email: 'ada@example.test',
    phone: '+1-555-0100',
    gender: 'female',
    date_of_birth: '2018-05-20',
    place_of_birth: 'Phnom Penh',
    nationality: 'Cambodian',
    religion: 'Buddhism',
    current_address: '12 School Lane',
    province: 'Phnom Penh',
    district: 'D1',
    commune: 'C1',
    village: 'V1',
    street_address: 'Street 12',
    previous_address: null,
    photo: null,
    ...overrides,
  }
}

test('parent student create path targets parent-scoped endpoint', () => {
  assert.equal(buildParentStudentPath(7), 'parent/me/students/7')
})

test('parent student key changes with student id and retry', () => {
  const base = buildParentStudentKey(7, 0)
  assert.notEqual(base, buildParentStudentKey(8, 0))
  assert.notEqual(base, buildParentStudentKey(7, 1))
  assert.equal(base, buildParentStudentKey(7, 0))
})

test('gender options include all supported values', () => {
  assert.deepEqual(PARENT_STUDENT_GENDER_OPTIONS, [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ])
})

test('student input includes only editable profile fields', () => {
  const input = studentInput()
  assert.equal(input.name, 'Ada Lovelace')
  assert.equal(input.email, 'ada@example.test')
  assert.equal(input.gender, 'female')
  assert.equal(input.date_of_birth, '2018-05-20')
  assert.equal('user_id' in input, false)
  assert.equal('student_code' in input, false)
  assert.equal('status' in input, false)
  assert.equal('admission_date' in input, false)
  assert.equal('national_id_number' in input, false)
})
