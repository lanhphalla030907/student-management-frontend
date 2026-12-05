import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import {
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactInitials,
} from '../emergency-contact-utils'
import { deleteStudentEmergencyContact } from '../emergency-contacts-api'
import type { EmergencyContact } from '../types'
import { EmergencyContactModal } from './EmergencyContactModal'

interface DeleteEmergencyContactDialogProps {
  studentId: number
  contact: EmergencyContact
  onCancel: () => void
  onDeleted: (message: string) => void
  onMissing: (message: string) => void
}

export function DeleteEmergencyContactDialog({
  studentId,
  contact,
  onCancel,
  onDeleted,
  onMissing,
}: DeleteEmergencyContactDialogProps) {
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
      await deleteStudentEmergencyContact(studentId, contact.id)
      onDeleted(`${contact.contact_name} was removed from the emergency contacts.`)
    } catch (error) {
      if (getEmergencyContactApiError(error)?.status === 404) {
        onMissing(
          'This emergency contact no longer exists. The list has been refreshed.',
        )
        return
      }

      setFormError(
        getEmergencyContactErrorMessage(
          error,
          'The emergency contact could not be deleted. Please try again.',
        ),
      )
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <EmergencyContactModal
      disabled={isSubmitting}
      open
      subtitle="The student record is not deleted."
      title="Delete emergency contact"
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
          {getEmergencyContactInitials(contact.contact_name)}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{contact.contact_name}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {contact.relationship}
          </p>
          <p className="mt-1 text-xs text-muted">
            {contact.phone}
            {contact.is_primary ? ' · Primary contact' : ''}
          </p>
        </div>
      </div>

      <Alert className="mt-4" tone="warning">
        This permanently removes the emergency contact from this student. The
        student record and parent accounts are not deleted.
        {contact.is_primary &&
          ' This is the primary contact; no other contact will be promoted automatically.'}
      </Alert>

      <p className="mt-4 text-sm leading-6 text-muted">
        Are you sure you want to delete{' '}
        <strong className="text-ink">{contact.contact_name}</strong>?
      </p>

      <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-line pt-4">
        <Button
          disabled={isSubmitting}
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Keep contact
        </Button>
        <Button
          loading={isSubmitting}
          type="button"
          variant="danger"
          onClick={handleDelete}
        >
          {isSubmitting ? 'Deleting…' : 'Delete contact'}
        </Button>
      </div>
    </EmergencyContactModal>
  )
}
