import { apiRequest } from '../../lib/api-client'
import {
  buildStudentEmergencyContactPath,
  buildStudentEmergencyContactsPath,
} from './emergency-contact-utils'
import type {
  CreateEmergencyContactInput,
  EmergencyContact,
  UpdateEmergencyContactInput,
} from './types'

export function getStudentEmergencyContacts(
  studentId: number | string,
  signal?: AbortSignal,
): Promise<EmergencyContact[]> {
  return apiRequest<EmergencyContact[]>(
    buildStudentEmergencyContactsPath(studentId),
    { signal },
  )
}

export function createStudentEmergencyContact(
  studentId: number | string,
  input: CreateEmergencyContactInput,
): Promise<EmergencyContact> {
  return apiRequest<EmergencyContact>(
    buildStudentEmergencyContactsPath(studentId),
    {
      method: 'POST',
      body: input,
    },
  )
}

export function updateStudentEmergencyContact(
  studentId: number | string,
  contactId: number | string,
  input: UpdateEmergencyContactInput,
): Promise<EmergencyContact> {
  return apiRequest<EmergencyContact>(
    buildStudentEmergencyContactPath(studentId, contactId),
    {
      method: 'PUT',
      body: input,
    },
  )
}

export function deleteStudentEmergencyContact(
  studentId: number | string,
  contactId: number | string,
): Promise<null> {
  return apiRequest<null>(
    buildStudentEmergencyContactPath(studentId, contactId),
    {
      method: 'DELETE',
    },
  )
}
