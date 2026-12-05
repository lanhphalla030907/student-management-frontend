import type {
  StudentDetail,
  StudentGender,
  StudentProfileFormValues,
  UpdateStudentProfileInput,
} from './types'

export const STUDENT_GENDER_OPTIONS: ReadonlyArray<{
  value: StudentGender
  label: string
}> = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export function isStudentGender(value: string): value is StudentGender {
  return STUDENT_GENDER_OPTIONS.some((option) => option.value === value)
}

export function getStudentGenderLabel(
  gender: StudentGender | string | null | undefined,
): string {
  const option = STUDENT_GENDER_OPTIONS.find(
    (candidate) => candidate.value === gender,
  )

  if (option) {
    return option.label
  }

  if (!gender) {
    return 'Not provided'
  }

  return gender.charAt(0).toUpperCase() + gender.slice(1)
}

export function getStudentProfileFieldValue(
  value: string | null | undefined,
  fallback = 'Not provided',
): string {
  return value?.trim() ? value.trim() : fallback
}

export function getStudentProfileFormValues(
  student: StudentDetail | null | undefined,
): StudentProfileFormValues {
  return {
    student_code: student?.student_code ?? '',
    name: student?.name ?? '',
    khmer_name: student?.khmer_name ?? '',
    gender: student?.gender ?? '',
    date_of_birth: student?.date_of_birth ?? '',
    place_of_birth: student?.place_of_birth ?? '',
    nationality: student?.nationality ?? '',
    religion: student?.religion ?? '',
    national_id_number: student?.national_id_number ?? '',
    phone: student?.phone ?? '',
    email: student?.email ?? '',
    current_address: student?.current_address ?? '',
    province: student?.province ?? '',
    district: student?.district ?? '',
    commune: student?.commune ?? '',
    village: student?.village ?? '',
    street_address: student?.street_address ?? '',
    previous_address: student?.previous_address ?? '',
  }
}

function optionalValue(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function buildStudentProfileUpdateInput(
  values: StudentProfileFormValues,
): UpdateStudentProfileInput {
  return {
    student_code: optionalValue(values.student_code),
    name: values.name.trim(),
    khmer_name: optionalValue(values.khmer_name),
    gender: values.gender || null,
    date_of_birth: optionalValue(values.date_of_birth),
    place_of_birth: optionalValue(values.place_of_birth),
    nationality: optionalValue(values.nationality),
    religion: optionalValue(values.religion),
    national_id_number: optionalValue(values.national_id_number),
    phone: optionalValue(values.phone),
    email: values.email.trim(),
    current_address: optionalValue(values.current_address),
    province: optionalValue(values.province),
    district: optionalValue(values.district),
    commune: optionalValue(values.commune),
    village: optionalValue(values.village),
    street_address: optionalValue(values.street_address),
    previous_address: optionalValue(values.previous_address),
  }
}
