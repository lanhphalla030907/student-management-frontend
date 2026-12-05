import type {
  CreateParentAndLinkInput,
  LinkParentInput,
  ParentFieldErrors,
  ParentFormValues,
  ParentRecord,
  ParentRelationshipErrorKind,
  ParentRequestState,
  ParentSearchQuery,
  RelationshipType,
  StudentParentsView,
  UpdateParentRelationshipInput,
} from './types'

export const RELATIONSHIP_TYPE_OPTIONS: ReadonlyArray<{
  value: RelationshipType
  label: string
}> = [
  { value: 'father', label: 'Father' },
  { value: 'mother', label: 'Mother' },
  { value: 'guardian', label: 'Guardian' },
  { value: 'other', label: 'Other' },
]

export const DEFAULT_RELATIONSHIP_TYPE: RelationshipType = 'guardian'

interface ParentApiErrorLike {
  status: number
  message: string
  validationErrors: ParentFieldErrors
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function getParentApiError(error: unknown): ParentApiErrorLike | null {
  if (!isRecord(error) || typeof error.status !== 'number') {
    return null
  }

  const message =
    typeof error.message === 'string' ? error.message : ''

  const validationErrors: ParentFieldErrors = {}
  if (isRecord(error.validationErrors)) {
    for (const [field, messages] of Object.entries(error.validationErrors)) {
      if (Array.isArray(messages)) {
        const validMessages = messages.filter(
          (message): message is string => typeof message === 'string',
        )
        if (validMessages.length > 0) {
          validationErrors[field] = validMessages
        }
      }
    }
  }

  return {
    status: error.status,
    message,
    validationErrors,
  }
}

export function getRelationshipTypeLabel(
  relationshipType: RelationshipType | string | null | undefined,
): string {
  const option = RELATIONSHIP_TYPE_OPTIONS.find(
    (candidate) => candidate.value === relationshipType,
  )
  if (option) {
    return option.label
  }

  if (!relationshipType) {
    return 'Not set'
  }

  return relationshipType.charAt(0).toUpperCase() + relationshipType.slice(1)
}

export function getParentInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

export function buildStudentParentsPath(studentId: number | string): string {
  return `students/${encodeURIComponent(String(studentId))}/parents`
}

export function buildStudentParentAccountsPath(
  studentId: number | string,
): string {
  return `${buildStudentParentsPath(studentId)}/accounts`
}

export function buildStudentParentsKey(
  studentId: number,
  retryCount: number,
): string {
  return JSON.stringify(['student-parents', studentId, retryCount])
}

export function buildParentSearchKey(
  query: ParentSearchQuery,
  retryCount: number,
): string {
  return JSON.stringify([
    'parent-search',
    query.search,
    query.page,
    query.perPage,
    retryCount,
  ])
}

export function buildStudentParentRelationshipPath(
  studentId: number | string,
  parentProfileId: number | string,
): string {
  return `${buildStudentParentsPath(studentId)}/${encodeURIComponent(
    String(parentProfileId),
  )}`
}

export function buildParentSearchPath(query: ParentSearchQuery): string {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })
  const search = query.search.trim()

  if (search) {
    params.set('search', search)
  }

  return `parents?${params.toString()}`
}

export function classifyParentRelationshipError(
  status: number | null | undefined,
): ParentRelationshipErrorKind {
  switch (status) {
    case 401:
      return 'unauthorized'
    case 403:
      return 'forbidden'
    case 404:
      return 'not-found'
    case 422:
      return 'validation'
    default:
      return 'error'
  }
}

export function getParentRelationshipErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getParentApiError(error)

  if (apiError) {
    switch (apiError.status) {
      case 401:
        return 'Your session has expired. Please sign in again.'
      case 403:
        return 'Only administrators can manage parent and guardian relationships.'
      case 404:
        return 'The requested student or parent relationship could not be found. Refresh and try again.'
      case 422: {
        const firstValidationError = Object.values(
          apiError.validationErrors,
        ).flat()[0]
        return firstValidationError ?? (apiError.message || fallback)
      }
      default:
        return apiError.message || fallback
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

export function getParentsLoadErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = getParentApiError(error)

  if (apiError?.status === 404) {
    return 'The student record could not be found. Return to the student list and try again.'
  }

  if (apiError?.status === 422) {
    return 'The parent list request was rejected. Refresh the page and try again.'
  }

  return getParentRelationshipErrorMessage(error, fallback)
}

export function getParentsLoadErrorCopy(kind: ParentRelationshipErrorKind): {
  title: string
  description: string
} {
  switch (kind) {
    case 'unauthorized':
      return {
        title: 'Your session has expired',
        description: 'Sign in again to manage parent and guardian links.',
      }
    case 'forbidden':
      return {
        title: 'Parent management access denied',
        description:
          'Only administrators can view or change parent and guardian relationships.',
      }
    case 'not-found':
      return {
        title: 'Student not found',
        description:
          'This student record could not be found. Return to the student list and try again.',
      }
    case 'validation':
      return {
        title: 'Parents could not be loaded',
        description:
          'The request was rejected. Refresh the page and try again.',
      }
    case 'error':
      return {
        title: 'Parents could not be loaded',
        description:
          'The linked parent records could not be retrieved. Please try again.',
      }
  }
}

export function deriveStudentParentsView(
  state: ParentRequestState<ParentRecord[]> | null,
  key: string,
  hasContext: boolean,
): StudentParentsView {
  if (!hasContext) {
    return {
      parents: null,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  const current = state?.key === key ? state : null
  if (current === null) {
    return {
      parents: null,
      errorKind: null,
      errorMessage: null,
      isLoading: true,
    }
  }

  if (current.status === 'success') {
    return {
      parents: current.data,
      errorKind: null,
      errorMessage: null,
      isLoading: false,
    }
  }

  return {
    parents: null,
    errorKind: current.kind,
    errorMessage: current.message,
    isLoading: false,
  }
}

export function getParentFieldErrors(error: unknown): ParentFieldErrors {
  return getParentApiError(error)?.validationErrors ?? {}
}

export function getParentFieldError(
  fieldErrors: ParentFieldErrors,
  field: string,
): string | undefined {
  return fieldErrors[field]?.join(' ')
}

export function getRelationshipFormValues(
  parent: ParentRecord | null | undefined,
): UpdateParentRelationshipInput {
  return {
    relationship_type:
      parent?.student_relationship?.relationship_type ??
      DEFAULT_RELATIONSHIP_TYPE,
    is_primary: parent?.student_relationship?.is_primary ?? false,
  }
}

export function isRelationshipType(value: string): value is RelationshipType {
  return RELATIONSHIP_TYPE_OPTIONS.some((option) => option.value === value)
}

export function isValidParentSelection(
  parent: ParentRecord | null,
): parent is ParentRecord {
  return (
    parent !== null &&
    Number.isInteger(parent.id) &&
    parent.id > 0 &&
    Number.isInteger(parent.parent_profile_id) &&
    parent.parent_profile_id > 0
  )
}

export function isLinkedParentProfile(
  parent: ParentRecord,
  linkedParentProfileIds: readonly number[],
): boolean {
  return linkedParentProfileIds.includes(parent.parent_profile_id)
}

export function canSubmitParentLink({
  isSubmitting,
  selectedParent,
  linkedParentProfileIds,
}: {
  isSubmitting: boolean
  selectedParent: ParentRecord | null
  linkedParentProfileIds: readonly number[]
}): boolean {
  return (
    !isSubmitting &&
    isValidParentSelection(selectedParent) &&
    !isLinkedParentProfile(selectedParent, linkedParentProfileIds)
  )
}

export function buildLinkParentInput(
  parent: ParentRecord,
  relationshipType: RelationshipType,
  isPrimary: boolean,
): LinkParentInput {
  return {
    parent_user_id: parent.id,
    relationship_type: relationshipType,
    is_primary: isPrimary,
  }
}

export function buildCreateParentAndLinkInput(
  values: ParentFormValues,
  relationshipType: RelationshipType,
  isPrimary: boolean,
): CreateParentAndLinkInput {
  const optionalValue = (value: string): string | null => {
    const trimmed = value.trim()
    return trimmed ? trimmed : null
  }

  return {
    full_name: values.full_name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    address: optionalValue(values.address),
    occupation: optionalValue(values.occupation),
    password: values.password,
    password_confirmation: values.password_confirmation,
    relationship_type: relationshipType,
    is_primary: isPrimary,
  }
}

export function buildUpdateParentRelationshipInput(
  relationshipType: RelationshipType,
  isPrimary: boolean,
): UpdateParentRelationshipInput {
  return {
    relationship_type: relationshipType,
    is_primary: isPrimary,
  }
}

export function getParentSearchOptions(
  parents: readonly ParentRecord[],
  linkedParentProfileIds: readonly number[],
): Array<{ parent: ParentRecord; isLinked: boolean }> {
  return parents.map((parent) => ({
    parent,
    isLinked: isLinkedParentProfile(parent, linkedParentProfileIds),
  }))
}

export function isDuplicateRelationshipError(error: unknown): boolean {
  const apiError = getParentApiError(error)
  if (!apiError || apiError.status !== 422) {
    return false
  }

  const parentError = apiError.validationErrors.parent_user_id?.join(' ') ?? ''
  return /already linked/i.test(parentError)
}
