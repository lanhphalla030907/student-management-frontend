import { useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Alert } from '../../../components/ui/Feedback'
import {
  getEmergencyContactApiError,
  getEmergencyContactErrorMessage,
  getEmergencyContactInitials,
} from '../../emergency-contacts/emergency-contact-utils'
import { EmergencyContactModal } from '../../emergency-contacts/components/EmergencyContactModal'
import { deleteParentEmergencyContact } from '../parent-portal-api'
import type { EmergencyContact } from '../../emergency-contacts/types'

interface ParentDeleteEmergencyContactDialogProps {
  studentId: number
  contact: EmergencyContact
  onCancel: () => void
  onDeleted: (message: string) => void
  onMissing: (message: string) => void
}

export function ParentDeleteEmergencyContactDialog({
  studentId,
  contact,
  onCancel,
  onDeleted,
  onMissing,
}: ParentDeleteEmergencyContactDialogProps) {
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
      await deleteParentEmergencyContact(studentId, contact.id)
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
      subtitle="This action removes the emergency contact from this student record."
      title="Delete emergency contact"
      onClose={onCancel}
    >
      <div className="space-y-4">
        {formError && (
          <Alert tone="error" title="Emergency contact could not be deleted">
            {formError}
          </Alert>
        )}

        <div className="rounded-control border border-line bg-canvas/60 px-4 py-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
            >
              {getEmergencyContactInitials(contact.contact_name)}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink">{contact.contact_name}</p>
              <p className="mt-1 text-sm text-muted">{contact.relationship}</p>
              <p className="mt-2 text-sm text-ink/80">{contact.phone}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            disabled={isSubmitting}
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            disabled={isSubmitting}
            loading={isSubmitting}
            onClick={() => void handleDelete()}
            variant="danger"
          >
            Delete contact
          </Button>
        </div>
      </div>
    </EmergencyContactModal>
  )
}
