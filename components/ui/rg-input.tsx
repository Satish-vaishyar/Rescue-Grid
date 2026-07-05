'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface RgInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode
  error?: string
  glow?: 'orange' | 'teal' | 'red' | 'none'
}

const RgInput = React.forwardRef<HTMLInputElement, RgInputProps>(
  ({ className, type, icon, error, glow = 'none', ...props }, ref) => {
    const glowClasses = {
      orange: 'focus:shadow-orange/50 focus:border-primary',
      teal: 'focus:shadow-secondary/50 focus:border-secondary',
      red: 'focus:shadow-red/50 focus:border-red',
      none: '',
    }

    return (
      <div className="relative w-full">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {icon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            'flex h-10 w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground transition-all placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 focus:shadow-lg backdrop-blur-sm',
            icon && 'pl-10',
            error && 'border-red/50 focus:border-red',
            glowClasses[glow],
            className
          )}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-red">{error}</p>
        )}
      </div>
    )
  }
)
RgInput.displayName = 'RgInput'

export { RgInput }
