import { apiRequest } from '../../lib/api-client'
import type {
  ParentAcademicProfile,
  ParentAssessment,
  ParentAttendanceHistoryQuery,
  ParentAttendanceHistoryResponse,
  ParentAttendanceStatisticsQuery,
  ParentAttendanceStatisticsResponse,
  ParentChildrenResponse,
  ParentCourseOffering,
  ParentFeeStructurePage,
  ParentFeeStructureQuery,
  ParentGuardian,
  ParentGuardianUpdateInput,
  ParentInvoice,
  ParentInvoiceDetailQuery,
  ParentInvoicePage,
  ParentInvoiceQuery,
  ParentOutstandingBalance,
  ParentPaymentPage,
  ParentPaymentQuery,
  ParentGradesQuery,
  ParentGradesResponse,
  ParentStudentDetail,
  ParentStudentUpdateInput,
} from './types'
import type {
  CreateEmergencyContactInput,
  EmergencyContact,
  UpdateEmergencyContactInput,
} from '../emergency-contacts/types'
import {
  buildParentAcademicProfilePath,
  buildParentAssessmentsPath,
  buildParentChildrenPath,
  buildParentCourseOfferingsPath,
  buildParentEmergencyContactPath,
  buildParentEmergencyContactsPath,
  buildParentFeeStructuresPath,
  buildParentGradesPath,
  buildParentGuardiansPath,
  buildParentHistoryPath,
  buildParentInvoicesPath,
  buildParentInvoicePath,
  buildParentOutstandingBalancePath,
  buildParentPaymentsPath,
  buildParentStudentPath,
  buildParentStatisticsPath,
} from './utils'

export function getParentChildren(
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<ParentChildrenResponse> {
  return apiRequest<ParentChildrenResponse>(
    buildParentChildrenPath(page, perPage),
    { signal },
  )
}

export function getParentStudent(
  studentId: number,
  signal?: AbortSignal,
): Promise<ParentStudentDetail> {
  return apiRequest<ParentStudentDetail>(
    buildParentStudentPath(studentId),
    { signal },
  )
}

export function getParentFeeStructures(
  query: ParentFeeStructureQuery,
  signal?: AbortSignal,
): Promise<ParentFeeStructurePage> {
  return apiRequest<ParentFeeStructurePage>(
    buildParentFeeStructuresPath(query.childId, query.page, query.perPage),
    { signal },
  )
}

export function getParentInvoices(
  query: ParentInvoiceQuery,
  signal?: AbortSignal,
): Promise<ParentInvoicePage> {
  return apiRequest<ParentInvoicePage>(
    buildParentInvoicesPath(query.childId, query.page, query.perPage),
    { signal },
  )
}

export function getParentInvoice(
  query: ParentInvoiceDetailQuery,
  signal?: AbortSignal,
): Promise<ParentInvoice> {
  return apiRequest<ParentInvoice>(
    buildParentInvoicePath(query.childId, query.invoiceId),
    { signal },
  )
}

export function getParentPayments(
  query: ParentPaymentQuery,
  signal?: AbortSignal,
): Promise<ParentPaymentPage> {
  return apiRequest<ParentPaymentPage>(
    buildParentPaymentsPath(query.childId, query.page, query.perPage),
    { signal },
  )
}

export function getParentOutstandingBalance(
  childId: number,
  signal?: AbortSignal,
): Promise<ParentOutstandingBalance> {
  return apiRequest<ParentOutstandingBalance>(
    buildParentOutstandingBalancePath(childId),
    { signal },
  )
}

export function getParentAttendanceHistory(
  query: ParentAttendanceHistoryQuery,
  signal?: AbortSignal,
): Promise<ParentAttendanceHistoryResponse> {
  return apiRequest<ParentAttendanceHistoryResponse>(
    buildParentHistoryPath(
      query.childId,
      query.filters,
      query.page,
      query.perPage,
    ),
    { signal },
  )
}

export function getParentAttendanceStatistics(
  query: ParentAttendanceStatisticsQuery,
  signal?: AbortSignal,
): Promise<ParentAttendanceStatisticsResponse> {
  return apiRequest<ParentAttendanceStatisticsResponse>(
    buildParentStatisticsPath(query.childId, query.filters),
    { signal },
  )
}

export function getParentCourseOfferings(
  childId: number,
  signal?: AbortSignal,
): Promise<ParentCourseOffering[]> {
  return apiRequest<ParentCourseOffering[]>(
    buildParentCourseOfferingsPath(childId),
    { signal },
  )
}

export function getParentAssessments(
  childId: number,
  signal?: AbortSignal,
): Promise<ParentAssessment[]> {
  return apiRequest<ParentAssessment[]>(
    buildParentAssessmentsPath(childId),
    { signal },
  )
}

export function getParentGrades(
  query: ParentGradesQuery,
  signal?: AbortSignal,
): Promise<ParentGradesResponse> {
  return apiRequest<ParentGradesResponse>(buildParentGradesPath(query), {
    signal,
  })
}

export function getParentAcademicProfile(
  studentId: number,
  signal?: AbortSignal,
): Promise<ParentAcademicProfile> {
  return apiRequest<ParentAcademicProfile>(
    buildParentAcademicProfilePath(studentId),
    { signal },
  )
}

export function getParentEmergencyContacts(
  studentId: number,
  signal?: AbortSignal,
): Promise<EmergencyContact[]> {
  return apiRequest<EmergencyContact[]>(
    buildParentEmergencyContactsPath(studentId),
    { signal },
  )
}

export function createParentEmergencyContact(
  studentId: number,
  input: CreateEmergencyContactInput,
): Promise<EmergencyContact> {
  return apiRequest<EmergencyContact>(
    buildParentEmergencyContactsPath(studentId),
    {
      method: 'POST',
      body: input,
    },
  )
}

export function updateParentEmergencyContact(
  studentId: number,
  contactId: number,
  input: UpdateEmergencyContactInput,
): Promise<EmergencyContact> {
  return apiRequest<EmergencyContact>(
    buildParentEmergencyContactPath(studentId, contactId),
    {
      method: 'PUT',
      body: input,
    },
  )
}

export function deleteParentEmergencyContact(
  studentId: number,
  contactId: number,
): Promise<null> {
  return apiRequest<null>(
    buildParentEmergencyContactPath(studentId, contactId),
    {
      method: 'DELETE',
    },
  )
}

export function getParentGuardians(
  studentId: number,
  signal?: AbortSignal,
): Promise<ParentGuardian[]> {
  return apiRequest<ParentGuardian[]>(
    buildParentGuardiansPath(studentId),
    { signal },
  )
}

export function updateParentGuardian(
  studentId: number,
  input: ParentGuardianUpdateInput,
): Promise<ParentGuardian> {
  return apiRequest<ParentGuardian>(
    buildParentGuardiansPath(studentId),
    {
      method: 'PUT',
      body: input,
    },
  )
}



export function updateParentStudent(
  studentId: number,
  input: ParentStudentUpdateInput,
  signal?: AbortSignal,
): Promise<unknown> {
  const formData = new FormData()
  formData.append('_method', 'PUT')

  if (input.name !== undefined) {
    formData.append('name', input.name)
  }
  if (input.email !== undefined) {
    formData.append('email', input.email)
  }
  if (input.phone !== undefined && input.phone !== null) {
    formData.append('phone', input.phone)
  }
  if (input.gender !== undefined && input.gender !== null) {
    formData.append('gender', input.gender)
  }
  if (input.date_of_birth !== undefined && input.date_of_birth !== null) {
    formData.append('date_of_birth', input.date_of_birth)
  }
  if (input.place_of_birth !== undefined && input.place_of_birth !== null) {
    formData.append('place_of_birth', input.place_of_birth)
  }
  if (input.nationality !== undefined && input.nationality !== null) {
    formData.append('nationality', input.nationality)
  }
  if (input.religion !== undefined && input.religion !== null) {
    formData.append('religion', input.religion)
  }
  if (
    input.current_address !== undefined &&
    input.current_address !== null
  ) {
    formData.append('current_address', input.current_address)
  }
  if (input.province !== undefined && input.province !== null) {
    formData.append('province', input.province)
  }
  if (input.district !== undefined && input.district !== null) {
    formData.append('district', input.district)
  }
  if (input.commune !== undefined && input.commune !== null) {
    formData.append('commune', input.commune)
  }
  if (input.village !== undefined && input.village !== null) {
    formData.append('village', input.village)
  }
  if (input.street_address !== undefined && input.street_address !== null) {
    formData.append('street_address', input.street_address)
  }
  if (
    input.previous_address !== undefined &&
    input.previous_address !== null
  ) {
    formData.append('previous_address', input.previous_address)
  }
  if (input.photo !== undefined && input.photo !== null) {
    formData.append('photo', input.photo)
  }

  return apiRequest<unknown>(buildParentStudentPath(studentId), {
    method: 'POST',
    body: formData,
    signal,
  })
}
