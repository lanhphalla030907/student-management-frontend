import { apiRequest } from '../../lib/api-client'
import type {
  AcademicTermData,
  AcademicTermFormData,
  AcademicTermsData,
  AcademicYearData,
  AcademicYearsData,
  AcademicYearFormData,
} from './types'

export function getAcademicYears(
  perPage = 100,
  signal?: AbortSignal,
  page = 1,
): Promise<AcademicYearsData> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  })

  return apiRequest<AcademicYearsData>(
    `academic-years?${params.toString()}`,
    { signal },
  )
}

export function createAcademicYear(
  input: AcademicYearFormData,
): Promise<AcademicYearData> {
  return apiRequest<AcademicYearData>('academic-years', {
    method: 'POST',
    body: input,
  })
}

export function getAcademicYear(
  yearId: number,
  signal?: AbortSignal,
): Promise<AcademicYearData> {
  return apiRequest<AcademicYearData>(`academic-years/${yearId}`, { signal })
}

export function updateAcademicYear(
  yearId: number,
  input: Partial<AcademicYearFormData>,
): Promise<AcademicYearData> {
  return apiRequest<AcademicYearData>(`academic-years/${yearId}`, {
    method: 'PATCH',
    body: input,
  })
}

export function getAcademicYearTerms(
  yearId: number,
  signal?: AbortSignal,
): Promise<AcademicTermsData> {
  return apiRequest<AcademicTermsData>(
    `academic-years/${yearId}/terms`,
    { signal },
  )
}

export function createAcademicTerm(
  yearId: number,
  input: AcademicTermFormData,
): Promise<AcademicTermData> {
  return apiRequest<AcademicTermData>(
    `academic-years/${yearId}/terms`,
    {
      method: 'POST',
      body: input,
    },
  )
}
