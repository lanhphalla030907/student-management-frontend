import { type ReactNode, useEffect, useId, useRef } from 'react'
import { CloseIcon } from '../../../components/ui/icons'

interface ParentRelationshipModalProps {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  disabled?: boolean
  maxWidthClassName?: string
  children: ReactNode
}

export function ParentRelationshipModal({
  open,
  title,
  subtitle,
  onClose,
  disabled = false,
  maxWidthClassName = 'max-w-xl',
  children,
}: ParentRelationshipModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClassName} rounded-panel border border-line bg-surface p-0 text-ink shadow-[var(--shadow-dialog)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]`}
      onCancel={(event) => {
        if (disabled) {
          event.preventDefault()
          return
        }
        onClose()
      }}
      onClick={(event) => {
        if (!disabled && event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="flex max-h-[90vh] flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink" id={titleId}>
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs leading-5 text-muted">{subtitle}</p>
            )}
          </div>
          <button
            aria-label="Close modal"
            className="shrink-0 rounded-control p-1.5 text-muted transition-colors hover:bg-canvas hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled}
            type="button"
            onClick={onClose}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  )
}
