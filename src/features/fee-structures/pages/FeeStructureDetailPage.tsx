import { Link, useParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { ErrorState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useFeeStructure } from '../hooks/useFeeStructure'

export function FeeStructureDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { data, error, isLoading, retry } = useFeeStructure(id)

  if (id === null) {
    return (
      <ErrorState
        title="Fee structure not found"
        description="The fee structure ID is invalid."
      />
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Financial management"
        title={data?.name ?? 'Fee structure details'}
        description="Review the fee structure and its academic period."
        actions={
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to="/fee-structures"
          >
            Back to fee structures
          </Link>
        }
      />
      {isLoading ? (
        <Card className="p-5">
          <p className="text-sm text-muted" role="status">
            Loading fee structure…
          </p>
        </Card>
      ) : error ? (
        <Card className="p-5">
          <ErrorState
            title="Fee structure could not be loaded"
            description={error}
            onRetry={retry}
          />
        </Card>
      ) : data ? (
        <Card className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Class group
            </p>
            <p className="mt-1 font-medium text-ink">
              {data.class_group.name} ({data.class_group.code})
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Academic period
            </p>
            <p className="mt-1 font-medium text-ink">
              {data.academic_year} · {data.term}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Amount
            </p>
            <p className="mt-1 font-medium text-ink">
              {data.amount} {data.currency}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Due date
            </p>
            <p className="mt-1 font-medium text-ink">{data.due_date}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Status
            </p>
            <div className="mt-2">
              <Badge
                variant={data.status === 'active' ? 'success' : 'neutral'}
              >
                {data.status}
              </Badge>
            </div>
          </div>
        </Card>
      ) : null}
    </>
  )
}
