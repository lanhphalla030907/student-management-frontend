import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCount, formatPercent } from '../money'
import type { FinancialDashboardStatusCount } from '../types'

interface InvoiceStatusDistributionChartProps {
  counts: FinancialDashboardStatusCount
}

const STATUSES = [
  { key: 'draft', label: 'Draft', color: 'var(--color-muted)' },
  { key: 'unpaid', label: 'Unpaid', color: 'var(--color-brand-500)' },
  {
    key: 'partially_paid',
    label: 'Partially paid',
    color: 'var(--color-warning-600)',
  },
  { key: 'paid', label: 'Paid', color: 'var(--color-success-600)' },
  { key: 'overdue', label: 'Overdue', color: 'var(--color-danger-600)' },
] as const

export function InvoiceStatusDistributionChart({
  counts,
}: InvoiceStatusDistributionChartProps) {
  const total =
    counts.total > 0
      ? counts.total
      : STATUSES.reduce((sum, status) => sum + counts[status.key], 0)

  const row: Record<string, string | number> = { name: 'Invoices' }
  for (const status of STATUSES) {
    row[status.key] = counts[status.key]
  }

  return (
    <div>
      <div aria-hidden="true" className="h-12 w-full">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart
            barCategoryGap={0}
            data={[row]}
            layout="vertical"
            margin={{ top: 6, right: 8, bottom: 6, left: 8 }}
          >
            <XAxis hide type="number" />
            <YAxis dataKey="name" hide type="category" />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-line)',
                borderRadius: 8,
                fontSize: 12,
              }}
              cursor={{ fill: 'var(--color-canvas)' }}
              formatter={(value) => {
                const count = Number(value)
                return `${formatCount(count)} (${formatPercent(count, total)})`
              }}
              labelStyle={{ color: 'var(--color-ink)', fontWeight: 600 }}
            />
            {STATUSES.map((status) => (
              <Bar
                barSize={22}
                dataKey={status.key}
                fill={status.color}
                key={status.key}
                name={status.label}
                stackId="status"
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-b border-line pb-2 text-xs font-medium text-muted">
        <span>Status</span>
        <span>Count · share</span>
      </div>
      <ul className="divide-y divide-line">
        {STATUSES.map((status) => (
          <li
            className="flex items-center justify-between gap-3 py-2 text-xs"
            key={status.key}
          >
            <span className="flex items-center gap-2 text-muted">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: status.color }}
              />
              {status.label}
            </span>
            <span className="tabular-nums text-ink">
              {formatCount(counts[status.key])}
              <span className="ml-2 inline-block min-w-12 text-right text-muted">
                {formatPercent(counts[status.key], total)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">
        Total invoices:{' '}
        <span className="font-medium tabular-nums text-ink">
          {formatCount(total)}
        </span>
      </p>

      <table className="sr-only">
        <caption>Invoice status distribution</caption>
        <thead>
          <tr>
            <th scope="col">Status</th>
            <th scope="col">Count</th>
            <th scope="col">Percentage</th>
          </tr>
        </thead>
        <tbody>
          {STATUSES.map((status) => (
            <tr key={status.key}>
              <th scope="row">{status.label}</th>
              <td>{counts[status.key]}</td>
              <td>{formatPercent(counts[status.key], total)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Total</th>
            <td>{total}</td>
            <td>100%</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
