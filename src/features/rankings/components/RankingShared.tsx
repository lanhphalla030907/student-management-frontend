import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Alert, ErrorState } from '../../../components/ui/Feedback'
import { Select } from '../../../components/ui/Select'
import type { RankingErrorInfo } from '../hooks/useRankings'

interface RankDisplayProps {
  rank: number | null
  rankCounts: Map<number, number>
}

export function RankDisplay({ rank, rankCounts }: RankDisplayProps) {
  if (rank === null) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-semibold text-muted tabular-nums">—</span>
        <Badge dot={false} variant="neutral">
          Unranked
        </Badge>
      </div>
    )
  }

  const isTiedOnPage = (rankCounts.get(rank) ?? 0) > 1
  const badgeVariant =
    rank === 1 ? 'success' : rank <= 3 ? 'info' : 'neutral'

  return (
    <div className="flex items-center gap-2">
      <Badge dot={false} variant={badgeVariant}>
        <span className="font-semibold tabular-nums">#{rank}</span>
      </Badge>
      {isTiedOnPage ? (
        <span className="text-[11px] font-medium text-muted">Tied</span>
      ) : null}
    </div>
  )
}

interface RankingErrorPanelProps {
  error: RankingErrorInfo
  onRetry: () => void
}

export function RankingErrorPanel({ error, onRetry }: RankingErrorPanelProps) {
  const fieldEntries = Object.entries(error.fieldErrors)

  if (error.status === 401) {
    return (
      <Card className="p-5">
        <Alert tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{error.title}</p>
              <p className="mt-1 text-xs">{error.message}</p>
            </div>
            <Link
              className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-control bg-primary px-3.5 text-xs font-medium text-white hover:bg-primary-hover"
              to="/login"
            >
              Sign in
            </Link>
          </div>
        </Alert>
      </Card>
    )
  }

  if (error.status === 422 && fieldEntries.length > 0) {
    return (
      <Card className="p-5">
        <Alert tone="error">
          <p className="font-semibold">{error.title}</p>
          <p className="mt-1 text-xs">{error.message}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
            {fieldEntries.map(([field, message]) => (
              <li key={field}>
                <span className="font-medium">{field}:</span> {message}
              </li>
            ))}
          </ul>
        </Alert>
      </Card>
    )
  }

  return (
    <Card className="p-5">
      <ErrorState
        description={error.message}
        onRetry={error.status === 403 ? undefined : onRetry}
        title={error.title}
      />
      {error.status === 403 ? (
        <div className="mt-3 flex justify-center">
          <Button onClick={onRetry} size="sm" type="button" variant="secondary">
            Check access again
          </Button>
        </div>
      ) : null}
    </Card>
  )
}

interface RankingStatusBannerProps {
  title: string
  subtitle: string
  rankingStatus: string
  extraMeta?: ReactNode
}

export function RankingStatusBanner({
  title,
  subtitle,
  rankingStatus,
  extraMeta,
}: RankingStatusBannerProps) {
  const isFinal = rankingStatus.toLowerCase() === 'final'

  return (
    <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <Badge variant={isFinal ? 'success' : 'warning'}>
            {isFinal ? 'Final rankings' : `Provisional (${rankingStatus})`}
          </Badge>
        </div>
        <p className="mt-1 text-xs leading-5 text-muted">{subtitle}</p>
      </div>
      {extraMeta ? (
        <div className="flex flex-wrap items-center gap-2">{extraMeta}</div>
      ) : null}
    </div>
  )
}

interface RankingFilterFooterProps {
  includeCompleted: boolean
  onIncludeCompletedChange: (checked: boolean) => void
  perPage: number
  onPerPageChange: (perPage: number) => void
  note?: string
}

export function RankingFilterOptions({
  includeCompleted,
  onIncludeCompletedChange,
  perPage,
  onPerPageChange,
  note,
}: RankingFilterFooterProps) {
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          checked={includeCompleted}
          className="size-4 rounded border-line text-primary focus:ring-primary"
          onChange={(event) => onIncludeCompletedChange(event.target.checked)}
          type="checkbox"
        />
        <span>Include completed enrollments</span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        {note ? <span className="text-xs text-muted">{note}</span> : null}
        <label className="flex items-center gap-2 text-xs text-muted">
          <span>Rows per page</span>
          <Select
            aria-label="Rows per page"
            className="min-h-9 w-24 py-1"
            onChange={(event) => onPerPageChange(Number(event.target.value))}
            value={String(perPage)}
          >
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </Select>
        </label>
      </div>
    </div>
  )
}
