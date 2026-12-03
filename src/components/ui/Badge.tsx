import type { HTMLAttributes } from 'react'

type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  dot?: boolean
}

const baseBadge =
  'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium leading-4'

const variants: Record<BadgeVariant, string> = {
  neutral: `${baseBadge} border-line bg-canvas text-muted`,
  info: `${baseBadge} border-brand-100 bg-brand-50 text-brand-700`,
  success: `${baseBadge} border-success-100 bg-success-50 text-success-700`,
  warning: `${baseBadge} border-warning-100 bg-warning-50 text-warning-700`,
  danger: `${baseBadge} border-danger-100 bg-danger-50 text-danger-700`,
}

export function Badge({
  variant = 'neutral',
  dot = true,
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={`${variants[variant]} ${className}`} {...props}>
      {dot ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  )
}
