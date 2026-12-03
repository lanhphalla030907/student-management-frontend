import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`min-h-11 w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink transition placeholder:text-muted/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted sm:min-h-10 ${
        invalid
          ? 'border-danger-600 focus-visible:border-danger-600 focus-visible:ring-danger-100'
          : 'border-line'
      } ${className}`}
      {...props}
    />
  )
}
