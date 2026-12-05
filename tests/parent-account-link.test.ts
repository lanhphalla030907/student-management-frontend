import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildCreateParentAndLinkInput,
  buildStudentParentAccountsPath,
  buildStudentParentsPath,
} from '../src/features/parents/parent-utils.ts'
import type { ParentFormValues } from '../src/features/parents/types.ts'

function formValues(overrides: Partial<ParentFormValues> = {}): ParentFormValues {
  return {
    full_name: '  Ada Lovelace  ',
    email: '  ada@example.com  ',
    phone: '  +1-555-0100  ',
    address: '  12 School Lane  ',
    occupation: '  Mathematician  ',
    password: '  secret password  ',
    password_confirmation: '  secret password  ',
    ...overrides,
  }
}

test('the create-and-link path is nested under the student parents endpoint', () => {
  assert.equal(buildStudentParentsPath(42), 'students/42/parents')
  assert.equal(
    buildStudentParentAccountsPath(42),
    'students/42/parents/accounts',
  )
  assert.equal(
    buildStudentParentAccountsPath('42'),
    'students/42/parents/accounts',
  )
})

test('create-and-link input trims contact fields but preserves the password exactly', () => {
  const input = buildCreateParentAndLinkInput(
    formValues(),
    'mother',
    true,
  )

  assert.deepEqual(input, {
    full_name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+1-555-0100',
    address: '12 School Lane',
    occupation: 'Mathematician',
    password: '  secret password  ',
    password_confirmation: '  secret password  ',
    relationship_type: 'mother',
    is_primary: true,
  })
})

test('optional create-and-link fields become null when left blank', () => {
  const input = buildCreateParentAndLinkInput(
    formValues({ address: '   ', occupation: '' }),
    'guardian',
    false,
  )

  assert.equal(input.address, null)
  assert.equal(input.occupation, null)
  assert.equal(input.relationship_type, 'guardian')
  assert.equal(input.is_primary, false)
})

test('create-and-link input cannot carry privileged identity or role fields', () => {
  const input = buildCreateParentAndLinkInput(
    formValues(),
    'father',
    false,
  )

  assert.equal('role' in input, false)
  assert.equal('user_id' in input, false)
  assert.equal('parent_profile_id' in input, false)
  assert.equal('parent_user_id' in input, false)
  assert.equal('student_id' in input, false)

  assert.deepEqual(Object.keys(input).sort(), [
    'address',
    'email',
    'full_name',
    'is_primary',
    'occupation',
    'password',
    'password_confirmation',
    'phone',
    'relationship_type',
  ])
})
