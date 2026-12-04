const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const countFormatter = new Intl.NumberFormat('en-US')

/**
 * Groups the integer part of a decimal string without converting the value to
 * a floating-point number. Fractional digits returned by the API are preserved
 * exactly, so currencies are not forced into any assumed decimal precision.
 */
export function formatMoney(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) {
    return '0'
  }

  const sign = trimmed.startsWith('-') ? '-' : ''
  const unsigned = sign ? trimmed.slice(1) : trimmed
  const dotIndex = unsigned.indexOf('.')
  const integerPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex)
  const fractionPart = dotIndex === -1 ? '' : unsigned.slice(dotIndex)

  if (!/^\d+$/.test(integerPart)) {
    return trimmed
  }

  const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return `${sign}${groupedInteger}${fractionPart}`
}

export function formatCurrencyAmount(value: string, currency: string): string {
  const formatted = formatMoney(value)
  return currency ? `${formatted} ${currency}` : formatted
}

export function formatCount(value: number): string {
  return Number.isFinite(value) ? countFormatter.format(value) : '0'
}

export function formatPercent(value: number, total: number): string {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) {
    return '0%'
  }

  const percentage = (value / total) * 100
  const rounded = Math.round(percentage * 10) / 10

  return Number.isInteger(rounded)
    ? `${rounded.toFixed(0)}%`
    : `${rounded.toFixed(1)}%`
}

/**
 * Converts a decimal string into a number for chart geometry only. Displayed
 * financial totals must always use the original string via formatMoney.
 */
export function toChartNumber(
  value: string | number | null | undefined,
): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Formats a YYYY-MM month key without timezone-dependent Date parsing. */
export function formatMonthLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) {
    return month
  }

  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  const monthName = MONTH_NAMES[monthIndex]

  if (!monthName || !Number.isFinite(year)) {
    return month
  }

  return `${monthName} ${year}`
}
