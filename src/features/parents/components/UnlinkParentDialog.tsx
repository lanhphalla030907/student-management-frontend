import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import {
  getParentApiError,
  getParentInitials,
  getParentRelationshipErrorMessage,
  getRelationshipTypeLabel,
} from '../parent-utils'
import { unlinkParentFromStudent } from '../parents-api'
import type { ParentRecord } from '../types'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface UnlinkParentDialogProps {
  studentId: number
  parent: ParentRecord
  onCancel: () => void
  onUnlinked: (message: string) => void
  onMissing: (message: string) => void
}

export function UnlinkParentDialog({
  studentId,
  parent,
  onCancel,
  onUnlinked,
  onMissing,
}: UnlinkParentDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const submissionInProgress = useRef(false)

  async function handleUnlink(): Promise<void> {
    if (submissionInProgress.current) {
      return
    }

    setFormError(null)
    submissionInProgress.current = true
    setIsSubmitting(true)

    try {
      await unlinkParentFromStudent(studentId, parent.parent_profile_id)
      onUnlinked(`${parent.full_name} was unlinked from this student.`)
    } catch (error) {
      if (getParentApiError(error)?.status === 404) {
        onMissing(
          'This parent relationship no longer exists. The linked parent list has been refreshed.',
        )
        return
      }

      setFormError(
        getParentRelationshipErrorMessage(
          error,
          'The parent could not be unlinked from this student. Please try again.',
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
      subtitle="The parent account and student record are not deleted."
      title="Unlink parent"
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
          <p className="mt-1 text-xs text-muted">
            Current relationship:{' '}
            {getRelationshipTypeLabel(
              parent.student_relationship?.relationship_type,
            )}
            {parent.student_relationship?.is_primary
              ? ' · Primary guardian'
              : ''}
          </p>
        </div>
      </div>

      <Alert className="mt-4" tone="warning">
        This removes only the relationship between this parent and this student.
        The parent account, login access, and student record will not be deleted.
      </Alert>

      <p className="mt-4 text-sm leading-6 text-muted">
        Are you sure you want to unlink <strong className="text-ink">{parent.full_name}</strong>{' '}
        from this student?
      </p>

      <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-line pt-4">
        <Button
          disabled={isSubmitting}
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Keep linked
        </Button>
        <Button
          loading={isSubmitting}
          type="button"
          variant="danger"
          onClick={handleUnlink}
        >
          {isSubmitting ? 'Unlinking…' : 'Unlink parent'}
        </Button>
      </div>
    </ParentRelationshipModal>
  )
}
