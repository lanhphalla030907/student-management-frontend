export interface AcademicTermOption {
  id: number
  academic_year_id: number
  name: string
  starts_on: string
  ends_on: string
  is_current: boolean
}

export interface AcademicYearOption {
  id: number
  name: string
  starts_on: string
  ends_on: string
  is_current: boolean
  terms: AcademicTermOption[]
  created_at: string | null
  updated_at: string | null
}

export interface AcademicYearsPagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface AcademicYearsData {
  academic_years: AcademicYearOption[]
  pagination: AcademicYearsPagination
}

export interface AcademicYearFormData {
  name: string
  starts_on: string
  ends_on: string
}

export interface AcademicTermFormData {
  name: string
  starts_on: string
  ends_on: string
}

export interface AcademicTermsData {
  academic_terms: AcademicTermOption[]
}

export type AcademicYearData = AcademicYearOption

export type AcademicTermData = AcademicTermOption
