import { Button } from '../../../components/ui/Button'
import { ParentRelationshipModal } from './ParentRelationshipModal'

interface AddParentMethodDialogProps {
  onCancel: () => void
  onSelectExisting: () => void
  onSelectNew: () => void
}

export function AddParentMethodDialog({
  onCancel,
  onSelectExisting,
  onSelectNew,
}: AddParentMethodDialogProps) {
  return (
    <ParentRelationshipModal
      open
      subtitle="Choose whether to link a parent account that already exists or create a new parent login."
      title="Add parent or guardian"
      onClose={onCancel}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          className="rounded-control border border-line bg-surface p-4 text-left transition hover:border-primary/50 hover:bg-canvas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          type="button"
          onClick={onSelectExisting}
        >
          <span className="block text-sm font-semibold text-ink">
            Use an existing parent
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted">
            Search parent accounts already in the directory and link one to this
            student.
          </span>
        </button>

        <button
          className="rounded-control border border-line bg-surface p-4 text-left transition hover:border-primary/50 hover:bg-canvas/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          type="button"
          onClick={onSelectNew}
        >
          <span className="block text-sm font-semibold text-ink">
            Create a new parent
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted">
            Create a parent login account and link it to this student in one
            step.
          </span>
        </button>
      </div>

      <div className="mt-5 flex justify-end border-t border-line pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </ParentRelationshipModal>
  )
}
