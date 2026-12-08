import { useEffect, useState } from 'react'
import { getAcademicYearTerms, getAcademicYears } from '../../academic-periods/academic-periods-api'
import type { AcademicTermOption, AcademicYearOption } from '../../academic-periods/types'

export function useAcademicPeriodOptions(selectedYearId: number | null) {
  const [years, setYears] = useState<AcademicYearOption[]>([])
  const [terms, setTerms] = useState<AcademicTermOption[]>([])
  const [yearsLoading, setYearsLoading] = useState(true)
  const [termsLoading, setTermsLoading] = useState(false)
  const [yearsError, setYearsError] = useState<string | null>(null)
  const [termsError, setTermsError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    void getAcademicYears(100, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setYears(data.academic_years)
        setYearsError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setYears([])
        setYearsError(error instanceof Error ? error.message : 'Failed to load academic years.')
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setYearsLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (selectedYearId === null) {
      setTerms([])
      setTermsError(null)
      setTermsLoading(false)
      return
    }

    const controller = new AbortController()
    setTermsLoading(true)
    setTermsError(null)

    void getAcademicYearTerms(selectedYearId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setTerms(data.academic_terms)
        setTermsError(null)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setTerms([])
        setTermsError(error instanceof Error ? error.message : 'Failed to load academic terms.')
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setTermsLoading(false)
        }
      })

    return () => controller.abort()
  }, [selectedYearId])

  return {
    years,
    terms: selectedYearId === null ? [] : terms,
    yearsLoading,
    termsLoading: selectedYearId === null ? false : termsLoading,
    yearsError,
    termsError: selectedYearId === null ? null : termsError,
  }
}
