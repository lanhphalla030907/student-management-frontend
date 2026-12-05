export type EmergencyContactErrorKind =
  | 'unauthorized'
  | 'forbidden'
  | 'not-found'
  | 'validation'
  | 'error'

export interface EmergencyContact {
  id: number
  student_id: number
  contact_name: string
  relationship: string
  phone: string
  alternative_phone: string | null
  address: string | null
  is_primary: boolean
  created_at: string | null
  updated_at: string | null
}

export interface EmergencyContactFormValues {
  contact_name: string
  relationship: string
  phone: string
  alternative_phone: string
  address: string
  is_primary: boolean
}

export interface CreateEmergencyContactInput {
  contact_name: string
  relationship: string
  phone: string
  alternative_phone: string | null
  address: string | null
  is_primary: boolean
}

export interface UpdateEmergencyContactInput {
  contact_name?: string
  relationship?: string
  phone?: string
  alternative_phone?: string | null
  address?: string | null
  is_primary?: boolean
}

export type EmergencyContactFieldErrors = Record<string, string[]>

export type EmergencyContactRequestState =
  | { key: string; status: 'success'; data: EmergencyContact[] }
  | {
      key: string
      status: 'error'
      kind: EmergencyContactErrorKind
      message: string
    }

export interface EmergencyContactsView {
  contacts: EmergencyContact[] | null
  errorKind: EmergencyContactErrorKind | null
  errorMessage: string | null
  isLoading: boolean
}
