import { useNavigate } from 'react-router'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { EmptyState } from '../../../components/ui/Feedback'
import { PageHeader } from '../../../components/ui/PageHeader'

export function ForbiddenPage() {
  const navigate = useNavigate()

  return (
    <Card className="mx-auto max-w-xl p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
        Error 403
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
        Access forbidden
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Your account does not have permission to view this page.
      </p>
      <Button className="mt-6" onClick={() => navigate('/')}>
        Back to Dashboard
      </Button>
    </Card>
  )
}

export function RestrictedHomePage() {
  return (
    <>
      <PageHeader
        eyebrow="Account access"
        title="School management access is restricted"
        description="This account does not have access to school-management modules."
      />
      <Card className="p-5 sm:p-6">
        <p className="text-sm leading-6 text-muted">
          If you need access, contact your school administrator.
        </p>
      </Card>
    </>
  )
}

export function ParentPortalPage() {
  return (
    <>
      <PageHeader
        eyebrow="Family access"
        title="Parent Portal"
        description="A private space for information permitted for your family."
      />
      <Card>
        <EmptyState
          title="Attendance is available in your portal"
          description="Open Attendance from the Parent Portal navigation to review statistics and history for your linked children. General school-management records remain unavailable to parent accounts."
        />
      </Card>
    </>
  )
}
