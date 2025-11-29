/**
 * Focus Trap Component
 * 
 * Traps keyboard focus within a container.
 * Essential for modals, dialogs, and dropdown menus.
 */

import { useEffect, useRef, ReactNode } from 'react'

interface FocusTrapProps {
  children: ReactNode
  /** Whether the focus trap is active */
  active?: boolean
  /** Element to focus when trap activates (defaults to first focusable) */
  initialFocus?: React.RefObject<HTMLElement>
  /** Element to focus when trap deactivates (defaults to previously focused) */
  returnFocus?: boolean
}

export function FocusTrap({ 
  children, 
  active = true, 
  initialFocus,
  returnFocus = true 
}: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!active) return

    // Store the currently focused element
    previouslyFocusedRef.current = document.activeElement as HTMLElement

    const container = containerRef.current
    if (!container) return

    // Get all focusable elements
    const getFocusableElements = () => {
      return container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), ' +
        'textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])'
      )
    }

    // Focus initial element
    const focusableElements = getFocusableElements()
    if (initialFocus?.current) {
      initialFocus.current.focus()
    } else if (focusableElements.length > 0) {
      focusableElements[0].focus()
    }

    // Handle tab key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    // Handle escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Let parent handle escape
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keydown', handleEscape)

      // Return focus to previously focused element
      if (returnFocus && previouslyFocusedRef.current) {
        previouslyFocusedRef.current.focus()
      }
    }
  }, [active, initialFocus, returnFocus])

  return (
    <div ref={containerRef}>
      {children}
    </div>
  )
}
