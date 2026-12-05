export type RelationshipType = 'father' | 'mother' | 'guardian' | 'other'

export type ParentRelationshipErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation'
  | 'error'

export interface ParentStudentRelationship {
  relationship_type: RelationshipType
  is_primary: boolean
}

export interface ParentRecord {
  id: number
  parent_profile_id: number
  full_name: string
  email: string
  phone: string | null
  address: string | null
  occupation: string | null
  student_relationship?: ParentStudentRelationship | null
  created_at: string | null
  updated_at: string | null
}

export interface ParentPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ParentSearchResponse {
  parents: ParentRecord[]
  pagination: ParentPagination
}

export interface ParentSearchQuery {
  search: string
  page: number
  perPage: number
}

export interface ParentFormValues {
  full_name: string
  email: string
  phone: string
  address: string
  occupation: string
  password: string
  password_confirmation: string
}

export interface CreateParentInput {
  full_name: string
  email: string
  phone: string
  address: string | null
  occupation: string | null
  password: string
  password_confirmation: string
}

export interface UpdateParentInput {
  full_name: string
  email: string
  phone: string
  address: string | null
  occupation: string | null
  password?: string
  password_confirmation?: string
}

export interface CreateParentAndLinkInput extends CreateParentInput {
  relationship_type: RelationshipType
  is_primary: boolean
}

export interface ParentFeedbackMessage {
  tone: 'success' | 'warning'
  message: string
}

export interface ParentListLocationState {
  parentFlash?: ParentFeedbackMessage
}

export interface LinkParentInput {
  parent_user_id: number
  relationship_type: RelationshipType
  is_primary: boolean
}

export interface UpdateParentRelationshipInput {
  relationship_type: RelationshipType
  is_primary: boolean
}

export type ParentFieldErrors = Record<string, string[]>

export type ParentRequestState<T> =
  | { key: string; status: 'success'; data: T }
  | {
      key: string
      status: 'error'
      kind: ParentRelationshipErrorKind
      message: string
    }

export interface StudentParentsView {
  parents: ParentRecord[] | null
  errorKind: ParentRelationshipErrorKind | null
  errorMessage: string | null
  isLoading: boolean
}
