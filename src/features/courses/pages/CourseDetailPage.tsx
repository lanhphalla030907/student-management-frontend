import { Link, useParams } from 'react-router'
import { Card } from '../../../components/ui/Card'
import { ErrorState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useCourse } from '../hooks/useCourse'

export function CourseDetailPage() {
  const { id: routeId } = useParams()
  const parsedId = Number(routeId)
  const id =
    Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { data, error, isLoading, retry } = useCourse(id)

  if (id === null) {
    return (
      <ErrorState
        title="Course not found"
        description="The course ID is invalid."
      />
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Academics"
        title={data?.title ?? 'Course details'}
        description="Review the course catalog record."
        actions={
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
            to="/courses"
          >
            Back to courses
          </Link>
        }
      />
      {isLoading ? (
        <Card className="p-5">
          <p className="text-sm text-muted" role="status">
            Loading course…
          </p>
        </Card>
      ) : error ? (
        <Card className="p-5">
          <ErrorState
            title="Course could not be loaded"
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
              Credits
            </p>
            <p className="mt-1 font-medium text-ink">{data.credits ?? '—'}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Description
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">
              {data.description || 'No description provided.'}
            </p>
          </div>
        </Card>
      ) : null}
    </>
  )
}
