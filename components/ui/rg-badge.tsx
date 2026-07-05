'use client'

import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const rgBadgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all',
  {
    variants: {
      variant: {
        default: 'bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30',
        secondary: 'bg-secondary/20 text-secondary border border-secondary/50 hover:bg-secondary/30',
        destructive: 'bg-red/20 text-red border border-red/50 hover:bg-red/30',
        success: 'bg-green/20 text-green border border-green/50 hover:bg-green/30',
        warning: 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 hover:bg-yellow-400/30',
        outline: 'border border-border bg-transparent text-foreground hover:bg-muted/50',
        glow: 'bg-primary/10 text-primary border border-primary/30 shadow-lg shadow-primary/20',
      },
      size: {
        sm: 'text-xs px-2 py-0.5',
        default: 'text-xs px-3 py-1',
        lg: 'text-sm px-4 py-1.5',
      },
      animated: {
        true: 'animate-pulse-glow',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      animated: false,
    },
  }
)

export interface RgBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof rgBadgeVariants> {
  icon?: React.ReactNode
  onRemove?: () => void
}

const RgBadge = React.forwardRef<HTMLDivElement, RgBadgeProps>(
  ({ className, variant, size, animated, icon, onRemove, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(rgBadgeVariants({ variant, size, animated }), className)}
      {...props}
    >
      {icon && <span className="flex items-center">{icon}</span>}
      {props.children}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 hover:opacity-70"
          aria-label="Remove badge"
        >
          ×
        </button>
      )}
    </div>
  )
)
RgBadge.displayName = 'RgBadge'

export { RgBadge, rgBadgeVariants }
