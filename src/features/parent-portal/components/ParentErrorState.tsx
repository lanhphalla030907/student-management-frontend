import { ErrorState } from '../../../components/ui/Feedback'
import type { ParentApiErrorKind } from '../utils'

interface ParentErrorStateProps {
  kind: ParentApiErrorKind
  message: string | null
  onRetry: () => void
  resource:
    | 'children'
    | 'statistics'
    | 'history'
    | 'course-offerings'
    | 'assessments'
    | 'grades'
    | 'fee-structures'
    | 'invoices'
    | 'invoice'
    | 'payments'
    | 'outstanding-balance'
  childName?: string | null
}

const resourceLabels = {
  children: 'Linked children',
  statistics: 'Attendance statistics',
  history: 'Attendance history',
  'course-offerings': 'Course offerings',
  assessments: 'Assessment results',
  grades: 'Final grades',
  'fee-structures': 'Fee structures',
  invoices: 'Invoices',
  invoice: 'Invoice',
  payments: 'Payments',
  'outstanding-balance': 'Outstanding balance',
}

export function ParentErrorState({
  kind,
  message,
  onRetry,
  resource,
  childName,
}: ParentErrorStateProps) {
  let title: string
  let description: string

  switch (kind) {
    case 'unauthorized':
      title = 'Your session has expired'
      description =
        message ||
        'Please sign in again to continue viewing attendance for your linked children.'
      break
    case 'forbidden':
      title = `${resourceLabels[resource]} access denied`
      description =
        message ||
        'Your account does not have permission to view this information.'
      break
    case 'not-found':
      title =
        resource === 'children'
          ? 'Linked child not found'
          : 'Child is no longer linked'
      description =
        message ||
        (resource === 'children'
          ? 'This child could not be found in your linked children.'
          : `${
              childName ? `${childName} is` : 'This child is'
            } no longer linked to your account. Refresh your linked children or choose another child.`)
      break
    default:
      title = `${resourceLabels[resource]} could not be loaded`
      description = message || 'Please try again in a moment.'
      break
  }

  return (
    <ErrorState title={title} description={description} onRetry={onRetry} />
  )
}
