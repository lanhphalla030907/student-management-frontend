import { useCallback, useEffect, useMemo, useState } from 'react'
import { isApiStatusError } from '../../auth/auth-errors'
import { getClassGroupMonthlySummary } from '../attendance-api'
import {
  buildMonthlySummaryKey,
  deriveMonthlySummaryView,
  getYearOptions,
  type MonthlySummaryState,
} from '../attendance-utils'

function getLocalYearAndMonth(): { year: string; month: string } {
  const now = new Date()
  return {
    year: String(now.getFullYear()),
    month: String(now.getMonth() + 1).padStart(2, '0'),
  }
}

function getMonthlyErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'The monthly attendance summary could not be loaded. Please try again.'
}

export function useMonthlyAttendance({
  selectedClassGroupId,
  enabled,
}: {
  selectedClassGroupId: string
  enabled: boolean
}) {
  const [initialPeriod] = useState(getLocalYearAndMonth)
  const [selectedYear, setSelectedYear] = useState(initialPeriod.year)
  const [selectedMonth, setSelectedMonth] = useState(initialPeriod.month)
  const [retryCount, setRetryCount] = useState(0)
  const [summaryState, setSummaryState] = useState<MonthlySummaryState | null>(
    null,
  )

  const classGroupIdNumber = Number(selectedClassGroupId)
  const classGroupId =
    Number.isInteger(classGroupIdNumber) && classGroupIdNumber > 0
      ? classGroupIdNumber
      : null
  const monthParam =
    selectedYear && selectedMonth ? `${selectedYear}-${selectedMonth}` : ''
  const hasContext = enabled && classGroupId !== null && Boolean(monthParam)
  const summaryKey = buildMonthlySummaryKey(classGroupId, monthParam, retryCount)

  useEffect(() => {
    if (!enabled || classGroupId === null || !monthParam) {
      return
    }

    const controller = new AbortController()

    void getClassGroupMonthlySummary(
      {
        classGroupId,
        month: monthParam,
      },
      controller.signal,
    ).then(
      (response) => {
        if (!controller.signal.aborted) {
          setSummaryState({ key: summaryKey, status: 'success', response })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setSummaryState(
            isApiStatusError(error, 403)
              ? {
                  key: summaryKey,
                  status: 'forbidden',
                  message: getMonthlyErrorMessage(error),
                }
              : {
                  key: summaryKey,
                  status: 'error',
                  message: getMonthlyErrorMessage(error),
                },
          )
        }
      },
    )

    return () => controller.abort()
  }, [classGroupId, enabled, monthParam, summaryKey])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const {
    monthlySummary,
    monthlyError,
    monthlyForbidden,
    monthlyForbiddenMessage,
    isLoadingMonthly,
  } = deriveMonthlySummaryView(summaryState, summaryKey, hasContext)

  const yearOptions = useMemo(
    () => getYearOptions(Number(initialPeriod.year)),
    [initialPeriod.year],
  )

  return {
    selectedYear,
    setSelectedYear,
    selectedMonth,
    setSelectedMonth,
    yearOptions,
    monthParam,
    hasContext: classGroupId !== null && Boolean(monthParam),
    monthlySummary,
    monthlyError,
    monthlyForbidden,
    monthlyForbiddenMessage,
    isLoadingMonthly,
    retry,
  }
}
