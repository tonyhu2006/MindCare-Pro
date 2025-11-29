/**
 * Live Region Component
 * 
 * Announces dynamic content changes to screen readers.
 * Use for status updates, form validation, loading states, etc.
 */

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface LiveRegionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  /** 
   * Politeness level:
   * - 'polite': Waits for user to finish current task (default)
   * - 'assertive': Interrupts immediately (use sparingly)
   */
  politeness?: 'polite' | 'assertive'
  /** If true, announces the entire region, not just changes */
  atomic?: boolean
  /** If true, content is visually hidden but announced */
  visuallyHidden?: boolean
}

export const LiveRegion = forwardRef<HTMLDivElement, LiveRegionProps>(
  ({ 
    children, 
    politeness = 'polite', 
    atomic = true, 
    visuallyHidden = false,
    className,
    ...props 
  }, ref) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-live={politeness}
        aria-atomic={atomic}
        className={cn(
          visuallyHidden && 'sr-only',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

LiveRegion.displayName = 'LiveRegion'

/**
 * Alert Region Component
 * 
 * For important messages that require immediate attention.
 * Automatically uses assertive politeness.
 */
export const AlertRegion = forwardRef<HTMLDivElement, Omit<LiveRegionProps, 'politeness'>>(
  ({ children, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className={className}
        {...props}
      >
        {children}
      </div>
    )
  }
)

AlertRegion.displayName = 'AlertRegion'
