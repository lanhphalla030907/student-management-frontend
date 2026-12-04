import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import type { ParentChild } from '../types'

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function getRelationshipLabel(relationshipType: string): string {
  if (!relationshipType) {
    return 'Linked child'
  }

  return relationshipType.charAt(0).toUpperCase() + relationshipType.slice(1)
}

function ChildIdentity({ child }: { child: ParentChild }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink/5 text-sm font-bold text-ink"
      >
        {getInitials(child.name)}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate font-semibold text-ink">{child.name}</span>
          {child.is_primary && <Badge variant="info">Primary</Badge>}
        </span>
        <span className="mt-1 block text-xs text-muted">
          {getRelationshipLabel(child.relationship_type)}
          {child.age !== null ? ` · Age ${child.age}` : ''}
        </span>
      </span>
    </span>
  )
}

interface ParentChildSelectorProps {
  linkedChildren: ParentChild[]
  selectedChild: ParentChild | null
  onSelect: (child: ParentChild) => void
}

export function ParentChildSelector({
  linkedChildren,
  selectedChild,
  onSelect,
}: ParentChildSelectorProps) {
  if (linkedChildren.length === 0) {
    return null
  }

  return (
    <Card aria-label="Linked children" className="mb-6 p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-ink">
          {linkedChildren.length === 1 ? 'Your linked child' : 'Choose a child'}
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          {linkedChildren.length === 1
            ? 'Attendance below is shown for this child.'
            : 'Attendance statistics and history are shown for the selected child only.'}
        </p>
      </div>

      {linkedChildren.length === 1 ? (
        <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-canvas/50 px-3.5 py-3">
          <ChildIdentity child={linkedChildren[0]} />
          <Badge variant="success">Selected</Badge>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {linkedChildren.map((child) => {
            const isSelected = selectedChild?.id === child.id
            return (
              <button
                key={child.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(child)}
                className={[
                  'rounded-control border px-3.5 py-3 text-left transition',
                  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                  isSelected
                    ? 'border-primary bg-brand-50/70'
                    : 'border-line bg-surface hover:border-primary/40 hover:bg-canvas/60',
                ].join(' ')}
              >
                <ChildIdentity child={child} />
              </button>
            )
          })}
        </div>
      )}
    </Card>
  )
}
