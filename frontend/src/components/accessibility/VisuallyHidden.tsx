/**
 * Visually Hidden Component
 * 
 * Hides content visually but keeps it accessible to screen readers.
 * Use for providing additional context to assistive technologies.
 */

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  /** If true, content becomes visible when focused (useful for skip links) */
  focusable?: boolean
}

export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  ({ children, focusable = false, className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'sr-only',
          focusable && 'focus:not-sr-only focus:absolute focus:z-50',
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)

VisuallyHidden.displayName = 'VisuallyHidden'
