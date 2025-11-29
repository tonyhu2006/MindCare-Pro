/**
 * Accessibility Hooks for MindCare Pro
 * 
 * 🎯 遵循第一性原则：通用性和泛化能力
 * - 键盘导航支持
 * - 屏幕阅读器支持
 * - 动画偏好检测
 * - 焦点管理
 */

import { useEffect, useRef, useCallback, useState } from 'react'

/**
 * Hook to detect user's reduced motion preference
 */
export function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersReducedMotion
}

/**
 * Hook for managing focus trap within a container
 */
export function useFocusTrap(isActive: boolean = true) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isActive || !containerRef.current) return

    const container = containerRef.current
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement?.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement?.focus()
        }
      }
    }

    container.addEventListener('keydown', handleKeyDown)
    firstElement?.focus()

    return () => container.removeEventListener('keydown', handleKeyDown)
  }, [isActive])

  return containerRef
}

/**
 * Hook for keyboard navigation in lists/grids
 */
export function useArrowKeyNavigation<T extends HTMLElement>(
  itemCount: number,
  options: {
    orientation?: 'horizontal' | 'vertical' | 'both'
    loop?: boolean
    onSelect?: (index: number) => void
  } = {}
) {
  const { orientation = 'vertical', loop = true, onSelect } = options
  const [focusedIndex, setFocusedIndex] = useState(0)
  const itemRefs = useRef<(T | null)[]>([])

  const setItemRef = useCallback((index: number) => (el: T | null) => {
    itemRefs.current[index] = el
  }, [])

  const focusItem = useCallback((index: number) => {
    const clampedIndex = loop
      ? ((index % itemCount) + itemCount) % itemCount
      : Math.max(0, Math.min(index, itemCount - 1))
    
    setFocusedIndex(clampedIndex)
    itemRefs.current[clampedIndex]?.focus()
  }, [itemCount, loop])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const keyActions: Record<string, () => void> = {
      ArrowUp: () => (orientation !== 'horizontal') && focusItem(focusedIndex - 1),
      ArrowDown: () => (orientation !== 'horizontal') && focusItem(focusedIndex + 1),
      ArrowLeft: () => (orientation !== 'vertical') && focusItem(focusedIndex - 1),
      ArrowRight: () => (orientation !== 'vertical') && focusItem(focusedIndex + 1),
      Home: () => focusItem(0),
      End: () => focusItem(itemCount - 1),
      Enter: () => onSelect?.(focusedIndex),
      ' ': () => onSelect?.(focusedIndex),
    }

    const action = keyActions[e.key]
    if (action) {
      e.preventDefault()
      action()
    }
  }, [focusedIndex, focusItem, itemCount, onSelect, orientation])

  return {
    focusedIndex,
    setFocusedIndex,
    setItemRef,
    handleKeyDown,
    getItemProps: (index: number) => ({
      ref: setItemRef(index),
      tabIndex: index === focusedIndex ? 0 : -1,
      onKeyDown: handleKeyDown,
      'aria-selected': index === focusedIndex,
    }),
  }
}

/**
 * Hook for announcing messages to screen readers
 */
export function useAnnounce() {
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.createElement('div')
    announcer.setAttribute('role', 'status')
    announcer.setAttribute('aria-live', priority)
    announcer.setAttribute('aria-atomic', 'true')
    announcer.className = 'sr-only'
    announcer.textContent = message
    
    document.body.appendChild(announcer)
    
    setTimeout(() => {
      document.body.removeChild(announcer)
    }, 1000)
  }, [])

  return announce
}

/**
 * Hook for managing skip links
 */
export function useSkipLink(targetId: string) {
  const skipToContent = useCallback(() => {
    const target = document.getElementById(targetId)
    if (target) {
      target.tabIndex = -1
      target.focus()
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [targetId])

  return skipToContent
}

/**
 * Hook for detecting high contrast mode
 */
export function usePrefersHighContrast(): boolean {
  const [prefersHighContrast, setPrefersHighContrast] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-contrast: more)').matches
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: more)')
    
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersHighContrast(event.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersHighContrast
}

/**
 * Hook for managing document title with announcements
 */
export function useDocumentTitle(title: string, announceChange: boolean = true) {
  const announce = useAnnounce()
  const previousTitle = useRef(document.title)

  useEffect(() => {
    const fullTitle = `${title} | MindCare Pro`
    document.title = fullTitle
    
    if (announceChange && previousTitle.current !== fullTitle) {
      announce(`Navigated to ${title}`)
    }
    
    previousTitle.current = fullTitle
  }, [title, announce, announceChange])
}
