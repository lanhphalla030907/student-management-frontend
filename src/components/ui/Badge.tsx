import type { HTMLAttributes } from 'react'

type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const baseBadge = 'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold leading-4'

const variants: Record<BadgeVariant, string> = {
  neutral: `${baseBadge} border-line/50 text-muted`,
  info: `${baseBadge} border-brand-600/30 text-brand-700 bg-brand-50`,
  success: `${baseBadge} border-success-600/30 text-success-700 bg-success-50`,
  warning: `${baseBadge} border-warning-600/30 text-warning-700 bg-warning-50`,
  danger: `${baseBadge} border-danger-600/30 text-danger-700 bg-danger-50`,
}

export function Badge({
  variant = 'neutral',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`${variants[variant]} ${className}`}
      {...props}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
