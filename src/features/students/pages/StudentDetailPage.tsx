import { Link, useParams } from 'react-router'
import { Card } from '../../../components/ui/Card'
import { ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useAuth } from '../../auth/useAuth'
import { StudentParentsSection } from '../../parents/components/StudentParentsSection'
import { StudentAvatar } from '../components/StudentAvatar'
import { useStudent } from '../hooks/useStudent'

export function StudentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const student = useStudent(id ?? '')

  if (!id) {
    return (
      <ErrorState
        description="A student identifier was not provided."
        title="Student could not be loaded"
      />
    )
  }

  if (student.isLoading) {
    return (
      <Card className="p-5">
        <LoadingState label="Loading student details…" />
      </Card>
    )
  }

  if (student.error) {
    return (
      <>
        <PageHeader
          eyebrow="People"
          title="Student details"
          actions={
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/students"
            >
              Back to students
            </Link>
          }
        />
        <Card className="p-5">
          <ErrorState
            description={student.error}
            onRetry={student.retry}
            title="Student details could not be loaded"
          />
        </Card>
      </>
    )
  }

  if (!student.data) {
    return null
  }

  return (
    <>
      <PageHeader
        eyebrow="People"
        title={student.data.name}
        description={`Student #${student.data.id}`}
        actions={
          <>
            {user?.role === 'admin' && (
              <Link
                className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
                to={`/students/${student.data.id}/grades`}
              >
                Grades
              </Link>
            )}
            <Link
              className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
              to="/students"
            >
              Back to students
            </Link>
          </>
        }
      />
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-4 border-b border-line pb-5">
          <StudentAvatar
            name={student.data.name}
            photoUrl={student.data.photo_url}
          />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-ink">
              {student.data.name}
            </h2>
            <p className="mt-1 text-sm text-muted">{student.data.email}</p>
          </div>
        </div>
        <dl className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Student ID
            </dt>
            <dd className="mt-1 text-sm text-ink">{student.data.id}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Email
            </dt>
            <dd className="mt-1 break-all text-sm text-ink">
              {student.data.email}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Created by
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {student.data.created_by.name ?? 'Not available'}
              {student.data.created_by.id !== null &&
                ` (User #${student.data.created_by.id})`}
            </dd>
          </div>
        </dl>
      </Card>
      {user?.role === 'admin' && (
        <StudentParentsSection
          canManage
          studentId={student.data.id}
        />
      )}
    </>
  )
}
