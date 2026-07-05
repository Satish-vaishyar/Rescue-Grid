'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export interface RgCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'orange' | 'teal' | 'red' | 'purple' | 'none'
  interactive?: boolean
  hover?: boolean
}

const RgCard = React.forwardRef<HTMLDivElement, RgCardProps>(
  ({ className, glow = 'none', interactive = false, hover = true, ...props }, ref) => {
    const glowClasses = {
      orange: 'border-primary/50 shadow-lg shadow-primary/20 hover:shadow-primary/40',
      teal: 'border-secondary/50 shadow-lg shadow-secondary/20 hover:shadow-secondary/40',
      red: 'border-red/50 shadow-lg shadow-red/20 hover:shadow-red/40',
      purple: 'border-purple/50 shadow-lg shadow-purple/20 hover:shadow-purple/40',
      none: 'border-border/50',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-lg border bg-card/40 backdrop-blur-md p-4 transition-all',
          glow !== 'none' && glowClasses[glow],
          interactive && 'cursor-pointer',
          hover && 'hover:bg-card/60 hover:border-border',
          className
        )}
        {...props}
      />
    )
  }
)
RgCard.displayName = 'RgCard'

export interface RgCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
const RgCardHeader = React.forwardRef<HTMLDivElement, RgCardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 pb-4', className)}
      {...props}
    />
  )
)
RgCardHeader.displayName = 'RgCardHeader'

export interface RgCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
const RgCardTitle = React.forwardRef<HTMLHeadingElement, RgCardTitleProps>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn('font-semibold leading-none tracking-tight text-lg text-foreground', className)}
      {...props}
    />
  )
)
RgCardTitle.displayName = 'RgCardTitle'

export interface RgCardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
const RgCardDescription = React.forwardRef<HTMLParagraphElement, RgCardDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  )
)
RgCardDescription.displayName = 'RgCardDescription'

export interface RgCardContentProps extends React.HTMLAttributes<HTMLDivElement> {}
const RgCardContent = React.forwardRef<HTMLDivElement, RgCardContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('pt-0', className)} {...props} />
  )
)
RgCardContent.displayName = 'RgCardContent'

export interface RgCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}
const RgCardFooter = React.forwardRef<HTMLDivElement, RgCardFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center pt-4', className)}
      {...props}
    />
  )
)
RgCardFooter.displayName = 'RgCardFooter'

export { RgCard, RgCardHeader, RgCardFooter, RgCardTitle, RgCardDescription, RgCardContent }
