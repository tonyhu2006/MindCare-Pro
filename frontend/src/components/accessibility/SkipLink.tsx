/**
 * Skip Link Component
 * 
 * Allows keyboard users to skip navigation and jump to main content.
 * Visible only when focused.
 */

import { useSkipLink } from '@/hooks/useAccessibility'

interface SkipLinkProps {
  targetId?: string
  children?: React.ReactNode
}

export function SkipLink({ targetId = 'main-content', children }: SkipLinkProps) {
  const skipToContent = useSkipLink(targetId)

  return (
    <a
      href={`#${targetId}`}
      onClick={(e) => {
        e.preventDefault()
        skipToContent()
      }}
      className="
        sr-only focus:not-sr-only
        fixed top-4 left-4 z-[9999]
        bg-primary text-primary-foreground
        px-4 py-2 rounded-md
        font-medium text-sm
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
        transition-all duration-200
      "
    >
      {children || 'Skip to main content'}
    </a>
  )
}
