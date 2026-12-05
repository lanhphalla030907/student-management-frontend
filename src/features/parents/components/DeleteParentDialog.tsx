import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import {
  getParentAccountErrorMessage,
  PARENT_DELETE_CONSEQUENCE,
} from '../parent-management-utils'
import {
  getParentApiError,
  getParentInitials,
} from '../parent-utils'
import { deleteParent } from '../parents-api'
import type { ParentRecord } from '../types'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface DeleteParentDialogProps {
  parent: ParentRecord
  onCancel: () => void
  onDeleted: (message: string) => void
  onMissing: (message: string) => void
}

export function DeleteParentDialog({
  parent,
  onCancel,
  onDeleted,
  onMissing,
}: DeleteParentDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const submissionInProgress = useRef(false)

  async function handleDelete(): Promise<void> {
    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await deleteParent(parent.id)
      onDeleted(`${parent.full_name}'s parent account was deleted.`)
    } catch (error) {
      if (getParentApiError(error)?.status === 404) {
        onMissing(
          'This parent account no longer exists. It may have already been deleted.',
        )
        return
      }

      setFormError(
        getParentAccountErrorMessage(
          error,
          'The parent account could not be deleted. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <ParentRelationshipModal
      disabled={isSubmitting}
      open
      subtitle="This action cannot be undone."
      title="Delete parent account"
      onClose={onCancel}
    >
      {formError && (
        <Alert className="mb-4" tone="error">
          {formError}
        </Alert>
      )}

      <div className="flex items-start gap-3 rounded-control border border-line bg-canvas/60 px-3.5 py-3">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
        >
          {getParentInitials(parent.full_name)}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{parent.full_name}</p>
          <p className="mt-0.5 truncate text-xs text-muted">{parent.email}</p>
          {parent.phone && (
            <p className="mt-1 text-xs text-muted">{parent.phone}</p>
          )}
        </div>
      </div>

      <Alert className="mt-4" tone="warning">
        {PARENT_DELETE_CONSEQUENCE}
      </Alert>

      <p className="mt-4 text-sm leading-6 text-muted">
        Are you sure you want to delete{' '}
        <strong className="text-ink">{parent.full_name}</strong>? The parent will
        no longer be able to sign in.
      </p>

      <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-line pt-4">
        <Button
          disabled={isSubmitting}
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Keep parent
        </Button>
        <Button
          loading={isSubmitting}
          type="button"
          variant="danger"
          onClick={handleDelete}
        >
          {isSubmitting ? 'Deleting…' : 'Delete parent'}
        </Button>
      </div>
    </ParentRelationshipModal>
  )
}
