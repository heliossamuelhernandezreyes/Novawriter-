import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'
import { es } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/<[^>]*>/g, ' ') // strip HTML
    .replace(/\s+/g, ' ')
    .trim()
  if (!cleaned) return 0
  return cleaned.split(' ').filter(Boolean).length
}

export function countWordsFromHtml(html: string): number {
  const div = document.createElement('div')
  div.innerHTML = html
  return countWords(div.textContent || '')
}

export function readingTime(wordCount: number): string {
  const minutes = Math.ceil(wordCount / 250)
  if (minutes < 1) return '< 1 min'
  if (minutes === 1) return '1 min'
  return `${minutes} min`
}

export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), "d MMM yyyy", { locale: es })
}

export function timeAgo(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true, locale: es })
}

export function formatWordCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`
  }
  return count.toString()
}

// Generate a random pastel cover color for new projects
const coverColors = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#10b981', // emerald
  '#3b82f6', // blue
  '#ef4444', // red
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#84cc16', // lime
]

export function randomCoverColor(): string {
  return coverColors[Math.floor(Math.random() * coverColors.length)]
}

export function genreLabel(genre: string): string {
  const labels: Record<string, string> = {
    fantasy: 'Fantasía',
    'sci-fi': 'Ciencia ficción',
    romance: 'Romance',
    thriller: 'Thriller',
    mystery: 'Misterio',
    horror: 'Terror',
    literary: 'Literaria',
    historical: 'Histórica',
    adventure: 'Aventura',
    other: 'Otro',
  }
  return labels[genre] ?? genre
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Borrador',
    revised: 'Revisado',
    final: 'Final',
  }
  return labels[status] ?? status
}

export function statusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
    revised: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    final: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  }
  return colors[status] ?? ''
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounce<T extends (...args: any[]) => any>(fn: T, delay: number): T {
  let timer: NodeJS.Timeout
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }) as T
}
