import { useId } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  formatCurrencyAmount,
  formatMonthLabel,
  toChartNumber,
} from '../money'
import type { FinancialDashboardMonthlyPoint } from '../types'

interface MonthlyInvoicedCollectedChartProps {
  points: FinancialDashboardMonthlyPoint[]
  currency: string
}

interface MonthlyChartDatum {
  month: string
  label: string
  invoiced: number
  collected: number
  invoicedLabel: string
  collectedLabel: string
}

const compactNumber = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const barRadius: [number, number, number, number] = [4, 4, 0, 0]

export function MonthlyInvoicedCollectedChart({
  points,
  currency,
}: MonthlyInvoicedCollectedChartProps) {
  const patternId = `collected-pattern-${useId().replace(/:/g, '')}`

  const data: MonthlyChartDatum[] = [...points]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((point) => ({
      month: point.month,
      label: formatMonthLabel(point.month),
      invoiced: toChartNumber(point.invoiced_amount),
      collected: toChartNumber(point.collected_amount),
      invoicedLabel: formatCurrencyAmount(point.invoiced_amount, currency),
      collectedLabel: formatCurrencyAmount(point.collected_amount, currency),
    }))

  const firstLabel = data[0]?.label
  const lastLabel = data[data.length - 1]?.label
  const rangeLabel =
    firstLabel && lastLabel && firstLabel !== lastLabel
      ? `${firstLabel} to ${lastLabel}`
      : (firstLabel ?? 'the selected range')

  return (
    <div>
      <div className="h-72 w-full sm:h-80">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart
            accessibilityLayer
            barGap={4}
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <defs>
              <pattern
                height="6"
                id={patternId}
                patternTransform="rotate(45)"
                patternUnits="userSpaceOnUse"
                width="6"
              >
                <rect fill="var(--color-success-50)" height="6" width="6" />
                <line
                  stroke="var(--color-success-600)"
                  strokeWidth="2.5"
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="6"
                />
              </pattern>
            </defs>
            <CartesianGrid
              stroke="var(--color-line)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              axisLine={{ stroke: 'var(--color-line)' }}
              dataKey="label"
              interval="preserveStartEnd"
              minTickGap={20}
              tick={{ fontSize: 12, fill: 'var(--color-muted)' }}
              tickLine={false}
            />
            <YAxis
              axisLine={false}
              tick={{ fontSize: 12, fill: 'var(--color-muted)' }}
              tickFormatter={(value: number) => compactNumber.format(value)}
              tickLine={false}
              width={56}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-line)',
                borderRadius: 8,
                fontSize: 12,
              }}
              cursor={{ fill: 'var(--color-canvas)' }}
              formatter={(value, name, item) => {
                const datum = item?.payload as MonthlyChartDatum | undefined
                if (!datum) {
                  return String(value)
                }

                return name === 'Collected'
                  ? datum.collectedLabel
                  : datum.invoicedLabel
              }}
              labelStyle={{ color: 'var(--color-ink)', fontWeight: 600 }}
            />
            <Bar
              dataKey="invoiced"
              fill="var(--color-brand-500)"
              maxBarSize={28}
              name="Invoiced"
              radius={barRadius}
            />
            <Bar
              dataKey="collected"
              fill={`url(#${patternId})`}
              maxBarSize={28}
              name="Collected"
              radius={barRadius}
              stroke="var(--color-success-600)"
              strokeWidth={1}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded-sm bg-brand-500" />
          Invoiced
        </li>
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-3 rounded-sm border border-success-600"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, var(--color-success-600) 0 1.5px, transparent 1.5px 4px)',
            }}
          />
          Collected
        </li>
      </ul>

      <table className="sr-only">
        <caption>
          Monthly invoiced and collected amounts in {currency}, {rangeLabel}.
        </caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Invoiced</th>
            <th scope="col">Collected</th>
          </tr>
        </thead>
        <tbody>
          {data.map((datum) => (
            <tr key={datum.month}>
              <th scope="row">{datum.label}</th>
              <td>{datum.invoicedLabel}</td>
              <td>{datum.collectedLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
