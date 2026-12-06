import type { ManualAssessmentType } from './types'

export const MANUAL_ASSESSMENT_TYPES: readonly ManualAssessmentType[] = [
  'assignment',
  'quiz',
  'midterm',
  'final',
  'participation',
  'other',
]

export const MANUAL_ASSESSMENT_TYPE_OPTIONS: ReadonlyArray<{
  value: ManualAssessmentType
  label: string
}> = [
  { value: 'assignment', label: 'Assignment' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'midterm', label: 'Midterm' },
  { value: 'final', label: 'Final' },
  { value: 'participation', label: 'Participation' },
  { value: 'other', label: 'Other' },
]

export function isManualAssessmentType(
  value: string,
): value is ManualAssessmentType {
  return (MANUAL_ASSESSMENT_TYPES as readonly string[]).includes(value)
}
