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
      aria-invalid={invalid || undefined}
      className={`min-h-11 w-full rounded-control border bg-surface px-3 py-2 pr-9 text-sm text-ink transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted sm:min-h-10 ${
        invalid
          ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-100'
          : 'border-line'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  )
}
