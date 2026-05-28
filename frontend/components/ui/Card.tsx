'use client'

import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass'
  hoverable?: boolean
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hoverable = false, ...props }, ref) => {
    const styles = {
      default: 'bg-white border border-border-color rounded-lg shadow-sm',
      glass: 'bg-white/70 backdrop-blur-lg border border-white/50 rounded-xl shadow-lg',
    }

    return (
      <div
        ref={ref}
        className={cn(
          styles[variant],
          hoverable && 'transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg',
          className
        )}
        {...props}
      />
    )
  }
)

Card.displayName = 'Card'
