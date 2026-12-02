import type { SelectHTMLAttributes } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export function Select({
  invalid = false,
  className = '',
  children,
  ...props
}: SelectProps) {
  return (
    <select
      className={`min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted ${
        invalid
          ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-50'
          : 'border-line'
      } ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  )
}
