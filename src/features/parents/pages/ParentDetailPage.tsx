import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, ErrorState, LoadingState } from '../../../components/ui/Feedback'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useAuth } from '../../auth/useAuth'
import { DeleteParentDialog } from '../components/DeleteParentDialog'
import { ParentAccountFormModal } from '../components/ParentAccountFormModal'
import { useParent } from '../hooks/useParent'
import {
  getParentAccountErrorCopy,
  parseParentId,
} from '../parent-management-utils'
import { getParentInitials } from '../parent-utils'
import type {
  ParentFeedbackMessage,
  ParentListLocationState,
} from '../types'

function formatDate(value: string | null): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

export function ParentDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const parentId = parseParentId(id)
  const parent = useParent(id)
  const [feedback, setFeedback] = useState<ParentFeedbackMessage | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const canManage = user?.role === 'admin'
  const parentData = parent.data
  const errorCopy = parent.errorKind
    ? getParentAccountErrorCopy(parent.errorKind)
    : null
  const backLink = (
    <Link
      className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
      to="/parents"
    >
      Back to parents
    </Link>
  )

  if (parentId === null) {
    return (
      <>
        <PageHeader
          eyebrow="People"
          title="Parent details"
          actions={backLink}
        />
        <Card className="p-5">
          <ErrorState
            description="A valid parent identifier was not provided."
            title="Parent account could not be loaded"
          />
        </Card>
      </>
    )
  }

  if (parent.isLoading) {
    return (
      <>
        <PageHeader
          eyebrow="People"
          title="Parent details"
          actions={backLink}
        />
        <Card className="p-5">
          <LoadingState label="Loading parent details…" />
        </Card>
      </>
    )
  }

  if (parent.errorKind || parent.errorMessage) {
    return (
      <>
        <PageHeader
          eyebrow="People"
          title="Parent details"
          actions={backLink}
        />
        <Card className="p-5">
          <ErrorState
            description={
              parent.errorMessage ??
              errorCopy?.description ??
              'The parent account details could not be loaded. Please try again.'
            }
            onRetry={parent.retry}
            title={errorCopy?.title ?? 'Parent account could not be loaded'}
          />
        </Card>
      </>
    )
  }

  if (!parentData) {
    return null
  }

  function openEditForm(): void {
    setFeedback(null)
    setIsDeleteOpen(false)
    setFormKey((key) => key + 1)
    setIsFormOpen(true)
  }

  function closeForm(): void {
    setIsFormOpen(false)
    setFormKey((key) => key + 1)
  }

  function handleSaved(message: string): void {
    setFeedback({ tone: 'success', message })
    closeForm()
    parent.retry()
  }

  function goToParentList(flash: ParentFeedbackMessage): void {
    const state: ParentListLocationState = { parentFlash: flash }
    navigate('/parents', { state })
  }

  return (
    <>
      <PageHeader
        eyebrow="People"
        title={parentData.full_name}
        description={`Parent account #${parentData.id}`}
        actions={
          <>
            {canManage && (
              <Button type="button" variant="secondary" onClick={openEditForm}>
                Edit parent
              </Button>
            )}
            {canManage && (
              <Button
                className="text-white"
                type="button"
                variant="danger"
                onClick={() => {
                  setFeedback(null)
                  setIsFormOpen(false)
                  setIsDeleteOpen(true)
                }}
              >
                Delete parent
              </Button>
            )}
            {backLink}
          </>
        }
      />

      {feedback && (
        <Alert className="mb-6" tone={feedback.tone}>
          {feedback.message}
        </Alert>
      )}

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-4 border-b border-line pb-5">
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft text-base font-semibold text-primary"
          >
            {getParentInitials(parentData.full_name)}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-ink">
              {parentData.full_name}
            </h2>
            <p className="mt-1 break-all text-sm text-muted">
              {parentData.email}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Phone
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {parentData.phone ?? 'Not provided'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Occupation
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {parentData.occupation ?? 'Not provided'}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Address
            </dt>
            <dd className="mt-1 whitespace-pre-line text-sm text-ink">
              {parentData.address ?? 'Not provided'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Account ID
            </dt>
            <dd className="mt-1 text-sm text-ink">#{parentData.id}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Created
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {formatDate(parentData.created_at)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">
              Last updated
            </dt>
            <dd className="mt-1 text-sm text-ink">
              {formatDate(parentData.updated_at)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="mt-5 p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink">Linked students</h2>
        <Alert className="mt-4" tone="info">
          The current parent details endpoint does not return linked students.
          To view or manage a parent–student relationship, open the student from
          the Students directory.
        </Alert>
        <Link
          className="mt-4 inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-canvas"
          to="/students"
        >
          Browse students
        </Link>
      </Card>

      {canManage && isFormOpen && (
        <ParentAccountFormModal
          key={formKey}
          parent={parentData}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      {canManage && isDeleteOpen && (
        <DeleteParentDialog
          parent={parentData}
          onCancel={() => setIsDeleteOpen(false)}
          onDeleted={(message) =>
            goToParentList({ tone: 'success', message })
          }
          onMissing={(message) =>
            goToParentList({ tone: 'warning', message })
          }
        />
      )}
    </>
  )
}
