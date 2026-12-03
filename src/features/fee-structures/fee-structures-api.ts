import { apiRequest } from '../../lib/api-client'
import type {
  FeeStructure,
  FeeStructureInput,
  FeeStructureListQuery,
  FeeStructureUpdateInput,
  FeeStructuresData,
  GeneratedInvoicesResult,
} from './types'

export function getFeeStructures(
  query: FeeStructureListQuery,
  signal?: AbortSignal,
): Promise<FeeStructuresData> {
  const params = new URLSearchParams({
    page: String(query.page),
    per_page: String(query.perPage),
  })

  if (query.classGroupId) {
    params.set('class_group_id', query.classGroupId)
  }
  if (query.academicYear) {
    params.set('academic_year', query.academicYear)
  }
  if (query.term) {
    params.set('term', query.term)
  }
  if (query.status) {
    params.set('status', query.status)
  }

  return apiRequest<FeeStructuresData>(
    `fee-structures?${params.toString()}`,
    { signal },
  )
}

export function getFeeStructure(
  id: number,
  signal?: AbortSignal,
): Promise<FeeStructure> {
  return apiRequest<FeeStructure>(`fee-structures/${id}`, { signal })
}

export function createFeeStructure(
  input: FeeStructureInput,
): Promise<FeeStructure> {
  return apiRequest<FeeStructure>('fee-structures', {
    method: 'POST',
    body: input,
  })
}

export function updateFeeStructure(
  id: number,
  input: FeeStructureUpdateInput,
): Promise<FeeStructure> {
  return apiRequest<FeeStructure>(`fee-structures/${id}`, {
    method: 'PUT',
    body: input,
  })
}

export function deleteFeeStructure(id: number): Promise<null> {
  return apiRequest<null>(`fee-structures/${id}`, {
    method: 'DELETE',
  })
}

export function generateInvoicesForFeeStructure(
  id: number,
): Promise<GeneratedInvoicesResult> {
  return apiRequest<GeneratedInvoicesResult>(
    `fee-structures/${id}/invoices`,
    { method: 'POST' },
  )
}
