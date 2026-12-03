import type { ReactNode } from 'react'
import { Button } from './Button'

interface LoadingStateProps {
  label?: string
}

export function LoadingState({ label = 'Loading…' }: LoadingStateProps) {
  return (
    <div
      className="flex min-h-32 items-center justify-center gap-3 text-sm font-medium text-muted"
      role="status"
    >
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-2 border-primary border-r-transparent"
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

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  return (
    <div className="mx-auto max-w-lg px-4 py-8 text-center">
      <div
        aria-hidden="true"
        className="mx-auto grid size-10 place-items-center rounded-full bg-danger-50 text-base font-semibold text-danger-600"
      >
        !
      </div>
      <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      {onRetry && (
        <Button className="mt-5" onClick={onRetry} variant="secondary">
          Try again
        </Button>
      )}
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="px-5 py-10 text-center">
      <div
        aria-hidden="true"
        className="mx-auto grid size-10 place-items-center rounded-full bg-brand-50 text-brand-700"
      >
        <span className="text-lg">—</span>
      </div>
      <h2 className="mt-3 text-sm font-semibold text-ink">{title}</h2>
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
  error: 'border-danger-100 bg-danger-50 text-danger-700',
  warning: 'border-warning-100 bg-warning-50 text-warning-700',
  success: 'border-success-100 bg-success-50 text-success-700',
  info: 'border-brand-100 bg-brand-50 text-brand-700',
}

export function Alert({ tone = 'info', children, className = '' }: AlertProps) {
  return (
    <div
      className={`rounded-control border px-3.5 py-3 text-sm leading-5 ${alertStyles[tone]} ${className}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
