import { Link, useParams } from 'react-router'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { ErrorState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useClassGroup } from '../hooks/useClassGroup'

export function ClassGroupDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { data, error, isLoading, retry } = useClassGroup(id)

  if (id === null) {
    return (
      <ErrorState
        title="Class group not found"
        description="The class group ID is invalid."
      />
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title={data?.name ?? 'Class group details'}
        description="Review the class group record."
        actions={
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to="/class-groups"
          >
            Back to class groups
          </Link>
        }
      />
      {isLoading ? (
        <Card className="p-5">
          <p className="text-sm text-muted" role="status">
            Loading class group…
          </p>
        </Card>
      ) : error ? (
        <Card className="p-5">
          <ErrorState
            title="Class group could not be loaded"
            description={error}
            onRetry={retry}
          />
        </Card>
      ) : data ? (
        <Card className="grid gap-5 p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Code
            </p>
            <p className="mt-1 font-medium text-ink">{data.code}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Capacity
            </p>
            <p className="mt-1 font-medium text-ink">{data.capacity}</p>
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
