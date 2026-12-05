import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildStudentProfileUpdateInput,
  getStudentGenderLabel,
  getStudentProfileFieldValue,
  getStudentProfileFormValues,
  isStudentGender,
} from '../src/features/students/student-profile-utils.ts'
import type {
  StudentDetail,
  StudentProfileFormValues,
} from '../src/features/students/types.ts'

function formValues(
  overrides: Partial<StudentProfileFormValues> = {},
): StudentProfileFormValues {
  return {
    student_code: '  STU-1  ',
    name: '  Sokha Chan  ',
    khmer_name: '  សុខា ចាន់  ',
    gender: 'female',
    date_of_birth: '2012-05-14',
    place_of_birth: '  Phnom Penh  ',
    nationality: '  Khmer  ',
    religion: '',
    national_id_number: '  ID-1  ',
    phone: '  +855 12 345 678  ',
    email: '  sokha@example.com  ',
    current_address: '  12 Street 271  ',
    province: '  Phnom Penh  ',
    district: '',
    commune: '',
    village: '',
    street_address: '',
    previous_address: '  Old address  ',
    ...overrides,
  }
}

function student(
  overrides: Partial<StudentDetail> = {},
): StudentDetail {
  return {
    id: 7,
    student_code: null,
    name: 'Sokha Chan',
    khmer_name: null,
    email: 'sokha@example.com',
    phone: null,
    gender: null,
    date_of_birth: null,
    place_of_birth: null,
    nationality: null,
    religion: null,
    current_address: null,
    province: null,
    district: null,
    commune: null,
    village: null,
    street_address: null,
    previous_address: null,
    photo_url: null,
    created_by: { id: 1, name: 'Admin' },
    ...overrides,
  }
}

test('buildStudentProfileUpdateInput trims values and converts blanks to null', () => {
  const input = buildStudentProfileUpdateInput(formValues())

  assert.equal(input.student_code, 'STU-1')
  assert.equal(input.name, 'Sokha Chan')
  assert.equal(input.khmer_name, 'សុខា ចាន់')
  assert.equal(input.gender, 'female')
  assert.equal(input.date_of_birth, '2012-05-14')
  assert.equal(input.email, 'sokha@example.com')
  assert.equal(input.phone, '+855 12 345 678')
  assert.equal(input.religion, null)
  assert.equal(input.district, null)
  assert.equal(input.commune, null)
  assert.equal(input.village, null)
  assert.equal(input.street_address, null)
  assert.equal(input.previous_address, 'Old address')
})

test('buildStudentProfileUpdateInput maps an unset gender to null', () => {
  const input = buildStudentProfileUpdateInput(formValues({ gender: '' }))

  assert.equal(input.gender, null)
})

test('buildStudentProfileUpdateInput keeps the required identity fields', () => {
  const input = buildStudentProfileUpdateInput(
    formValues({ name: '  Sokha Chan  ', email: '  sokha@example.com  ' }),
  )

  assert.equal(input.name, 'Sokha Chan')
  assert.equal(input.email, 'sokha@example.com')
})

test('getStudentProfileFormValues fills missing values with empty strings', () => {
  const values = getStudentProfileFormValues(student())

  assert.equal(values.name, 'Sokha Chan')
  assert.equal(values.email, 'sokha@example.com')
  assert.equal(values.student_code, '')
  assert.equal(values.khmer_name, '')
  assert.equal(values.gender, '')
  assert.equal(values.date_of_birth, '')
  assert.equal(values.national_id_number, '')
  assert.equal(values.previous_address, '')
})

test('getStudentProfileFormValues copies stored profile values', () => {
  const values = getStudentProfileFormValues(
    student({
      student_code: 'STU-1',
      khmer_name: 'សុខា ចាន់',
      gender: 'female',
      date_of_birth: '2012-05-14',
      phone: '+855 12 345 678',
      national_id_number: 'ID-1',
      province: 'Phnom Penh',
    }),
  )

  assert.equal(values.student_code, 'STU-1')
  assert.equal(values.khmer_name, 'សុខា ចាន់')
  assert.equal(values.gender, 'female')
  assert.equal(values.date_of_birth, '2012-05-14')
  assert.equal(values.phone, '+855 12 345 678')
  assert.equal(values.national_id_number, 'ID-1')
  assert.equal(values.province, 'Phnom Penh')
})

test('gender helpers accept only known options', () => {
  assert.equal(isStudentGender('female'), true)
  assert.equal(isStudentGender('male'), true)
  assert.equal(isStudentGender('other'), true)
  assert.equal(isStudentGender('unknown'), false)
  assert.equal(isStudentGender(''), false)
  assert.equal(getStudentGenderLabel('male'), 'Male')
  assert.equal(getStudentGenderLabel('female'), 'Female')
  assert.equal(getStudentGenderLabel(null), 'Not provided')
  assert.equal(getStudentGenderLabel('legacy'), 'Legacy')
})

test('profile field values fall back when blank', () => {
  assert.equal(getStudentProfileFieldValue('  '), 'Not provided')
  assert.equal(getStudentProfileFieldValue(null), 'Not provided')
  assert.equal(getStudentProfileFieldValue('  Phnom Penh  '), 'Phnom Penh')
  assert.equal(getStudentProfileFieldValue(null, '—'), '—')
})
