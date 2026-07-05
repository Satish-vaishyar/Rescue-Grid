'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const rgButtonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-primary/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/90 active:scale-95 shadow-lg hover:shadow-xl hover:shadow-secondary/50',
        destructive:
          'bg-red/90 text-white hover:bg-red active:scale-95 shadow-lg hover:shadow-xl hover:shadow-red/50',
        outline:
          'border border-primary text-primary hover:bg-primary/10 active:scale-95',
        outline_secondary:
          'border border-secondary text-secondary hover:bg-secondary/10 active:scale-95',
        ghost:
          'hover:bg-accent/10 text-foreground active:scale-95',
        link: 'text-primary underline-offset-4 hover:underline',
        glow: 'bg-primary/20 text-primary border border-primary/50 hover:bg-primary/30 hover:shadow-lg hover:shadow-primary/50 active:scale-95',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
        icon_sm: 'h-8 w-8',
        icon_lg: 'h-12 w-12',
      },
      animation: {
        none: '',
        pulse: 'animate-pulse-glow',
        float: 'animate-float',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      animation: 'none',
    },
  }
)

export interface RgButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof rgButtonVariants> {
  asChild?: boolean
  loading?: boolean
}

const RgButton = React.forwardRef<HTMLButtonElement, RgButtonProps>(
  ({ className, variant, size, animation, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(rgButtonVariants({ variant, size, animation, className }))}
        ref={ref}
        disabled={loading || disabled}
        {...props}
      >
        {loading && (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </Comp>
    )
  }
)
RgButton.displayName = 'RgButton'

export { RgButton, rgButtonVariants }
