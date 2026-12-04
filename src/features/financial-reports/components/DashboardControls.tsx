import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { FormField } from '../../../components/ui/FormField'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import type {
  AcademicTermOption,
  AcademicYearOption,
} from '../../academic-periods/types'

interface DashboardControlsProps {
  academicYears: AcademicYearOption[]
  selectedAcademicYearId: string
  onAcademicYearChange: (academicYearId: string) => void
  academicTerms: AcademicTermOption[]
  selectedAcademicTermId: string
  onAcademicTermChange: (academicTermId: string) => void
  academicTermsLoading: boolean
  academicTermsError: string | null
  onRetryAcademicTerms: () => void
  asOf: string
  onAsOfChange: (value: string) => void
  onClearAsOf: () => void
  currencies: string[]
  selectedCurrency: string
  onCurrencyChange: (currency: string) => void
  resolvedAsOf: string
}

export function DashboardControls({
  academicYears,
  selectedAcademicYearId,
  onAcademicYearChange,
  academicTerms,
  selectedAcademicTermId,
  onAcademicTermChange,
  academicTermsLoading,
  academicTermsError,
  onRetryAcademicTerms,
  asOf,
  onAsOfChange,
  onClearAsOf,
  currencies,
  selectedCurrency,
  onCurrencyChange,
  resolvedAsOf,
}: DashboardControlsProps) {
  return (
    <Card className="mb-6 p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        {currencies.length > 1 && (
          <div className="space-y-1.5">
            <span
              className="block text-sm font-medium text-ink"
              id="dashboard-currency-label"
            >
              Currency
            </span>
            <div
              aria-labelledby="dashboard-currency-label"
              className="flex flex-wrap gap-2"
              role="group"
            >
              {currencies.map((currency) => (
                <Button
                  aria-pressed={selectedCurrency === currency}
                  key={currency}
                  onClick={() => onCurrencyChange(currency)}
                  size="sm"
                  type="button"
                  variant={
                    selectedCurrency === currency ? 'primary' : 'secondary'
                  }
                >
                  {currency}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div className="lg:min-w-48">
          <FormField htmlFor="dashboard-academic-year" label="Academic Year">
            <Select
              id="dashboard-academic-year"
              onChange={(event) =>
                onAcademicYearChange(event.currentTarget.value)
              }
              value={selectedAcademicYearId}
            >
              {academicYears.map((academicYear) => (
                <option key={academicYear.id} value={academicYear.id}>
                  {academicYear.name}
                  {academicYear.is_current ? ' (current)' : ''}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="lg:min-w-56">
          <FormField
            error={academicTermsError ?? undefined}
            helperText={
              academicTermsLoading
                ? 'Loading academic terms…'
                : academicTerms.length === 0
                  ? 'No terms are defined for this year. All Terms includes year-level invoices.'
                  : 'Choose All Terms to include every term in the year.'
            }
            htmlFor="dashboard-academic-term"
            label="Academic Term"
          >
            <div className="flex items-center gap-2">
              <Select
                aria-busy={academicTermsLoading || undefined}
                disabled={academicTermsLoading || Boolean(academicTermsError)}
                id="dashboard-academic-term"
                onChange={(event) =>
                  onAcademicTermChange(event.currentTarget.value)
                }
                value={selectedAcademicTermId}
              >
                <option value="">All Terms</option>
                {academicTerms.map((academicTerm) => (
                  <option key={academicTerm.id} value={academicTerm.id}>
                    {academicTerm.name}
                    {academicTerm.is_current ? ' (current)' : ''}
                  </option>
                ))}
              </Select>
              {academicTermsError ? (
                <Button
                  onClick={onRetryAcademicTerms}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  Retry
                </Button>
              ) : null}
            </div>
          </FormField>
        </div>

        <div className="lg:min-w-64">
          <FormField
            helperText={`Leave empty to use today${resolvedAsOf ? ` (${resolvedAsOf})` : ''}. Applies to overdue amounts, status counts, and the chart window.`}
            htmlFor="dashboard-as-of"
            label="As of date"
          >
            <div className="flex items-center gap-2">
              <Input
                className="min-w-0 flex-1"
                id="dashboard-as-of"
                name="as_of"
                onChange={(event) => onAsOfChange(event.currentTarget.value)}
                type="date"
                value={asOf}
              />
              <Button
                disabled={!asOf}
                onClick={onClearAsOf}
                size="sm"
                type="button"
                variant="secondary"
              >
                Clear
              </Button>
            </div>
          </FormField>
        </div>
      </div>
    </Card>
  )
}
