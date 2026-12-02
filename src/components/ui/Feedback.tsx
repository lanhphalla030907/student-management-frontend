import type { ReactNode } from 'react'
import { Button } from './Button'
import { Card } from './Card'

interface LoadingStateProps {
  label?: string
}

export function LoadingState({
  label = 'Loading…',
}: LoadingStateProps) {
  return (
    <div
      className="flex min-h-40 items-center justify-center gap-3 text-sm font-medium text-muted"
      role="status"
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-brand-600 border-r-transparent"
      />
      {label}
    </div>
  )
}

interface ErrorStateProps {
  title: string
  description: string
  onRetry?: () => void
}

export function ErrorState({
  title,
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <Card className="mx-auto max-w-lg p-6 text-center">
      <div className="mx-auto grid size-10 place-items-center rounded-full bg-danger-50 text-lg font-bold text-danger-600">
        !
      </div>
      <h2 className="mt-4 text-lg font-bold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      {onRetry && (
        <Button className="mt-5" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Card>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="px-5 py-12 text-center">
      <div
        aria-hidden="true"
        className="mx-auto grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700"
      >
        <span className="text-lg">—</span>
      </div>
      <h2 className="mt-3 font-semibold text-ink">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

interface AlertProps {
  tone?: 'error' | 'warning' | 'success' | 'info'
  children: ReactNode
  className?: string
}

const alertStyles = {
  error: 'border-danger-600/20 bg-danger-50 text-danger-600',
  warning: 'border-warning-700/20 bg-warning-50 text-warning-700',
  success: 'border-success-700/20 bg-success-50 text-success-700',
  info: 'border-brand-600/20 bg-brand-50 text-brand-800',
}

export function Alert({
  tone = 'info',
  children,
  className = '',
}: AlertProps) {
  return (
    <div
      className={`rounded-lg border px-3.5 py-3 text-sm leading-5 ${alertStyles[tone]} ${className}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
