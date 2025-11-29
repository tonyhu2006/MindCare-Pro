import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const target = new Date(date)
  const diffMs = now.getTime() - target.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(date)
}

export function getMoodEmoji(mood: string): string {
  const moodEmojis: Record<string, string> = {
    happy: '😊',
    calm: '😌',
    neutral: '😐',
    anxious: '😰',
    sad: '😢',
    angry: '😠',
    excited: '🤩',
    tired: '😴',
  }
  return moodEmojis[mood] || '😐'
}

export function getMoodColor(mood: string): string {
  const moodColors: Record<string, string> = {
    happy: 'text-yellow-500',
    calm: 'text-blue-500',
    neutral: 'text-gray-500',
    anxious: 'text-purple-500',
    sad: 'text-indigo-500',
    angry: 'text-red-500',
    excited: 'text-orange-500',
    tired: 'text-slate-500',
  }
  return moodColors[mood] || 'text-gray-500'
}

export function getSeverityColor(severity: string): string {
  const severityColors: Record<string, string> = {
    minimal: 'text-green-500 bg-green-50',
    mild: 'text-yellow-500 bg-yellow-50',
    moderate: 'text-orange-500 bg-orange-50',
    severe: 'text-red-500 bg-red-50',
  }
  return severityColors[severity] || 'text-gray-500 bg-gray-50'
}
