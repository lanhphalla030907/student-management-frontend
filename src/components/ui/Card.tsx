import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <section
      className={`rounded-card border border-line bg-surface ${className}`}
      {...props}
    >
      {children}
    </section>
  )
}
