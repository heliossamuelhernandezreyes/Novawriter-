'use client'

import { Check, Loader2, Clock, BookOpen, Target } from 'lucide-react'
import { useEditorStore, useSettings } from '@/lib/store'
import { cn, formatWordCount, readingTime, timeAgo } from '@/lib/utils'
import type { Project, Scene } from '@/lib/types'

interface Props {
  project: Project
  scene: Scene | null
  wordCount: number
}

export default function EditorStatusBar({ project, scene, wordCount }: Props) {
  const { isSaving, lastSavedAt, sessionWordCount } = useEditorStore()
  const { showWordCount, showReadingTime } = useSettings()

  const goalPercent = project.dailyGoal > 0
    ? Math.min(100, Math.round((sessionWordCount / project.dailyGoal) * 100))
    : 0

  return (
    <div className="flex items-center justify-between px-4 py-1.5 border-t border-[var(--border)] bg-[var(--bg-surface)] text-xs text-[var(--text-muted)] select-none">
      {/* Left: scene info */}
      <div className="flex items-center gap-3">
        {scene && (
          <span className="text-[var(--text-secondary)]">{scene.title}</span>
        )}
        {scene && (
          <span
            className={cn(
              'px-1.5 py-0.5 rounded text-[10px] font-medium',
              scene.status === 'draft' && 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
              scene.status === 'revised' && 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
              scene.status === 'final' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            )}
          >
            {scene.status === 'draft' ? 'Borrador' : scene.status === 'revised' ? 'Revisado' : 'Final'}
          </span>
        )}
      </div>

      {/* Center: word count & reading time */}
      <div className="flex items-center gap-4">
        {showWordCount && (
          <div className="flex items-center gap-1">
            <BookOpen size={11} />
            <span>{wordCount.toLocaleString()} palabras</span>
          </div>
        )}
        {showReadingTime && (
          <div className="flex items-center gap-1">
            <Clock size={11} />
            <span>{readingTime(wordCount)}</span>
          </div>
        )}
        {sessionWordCount > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1">
              <Target size={11} />
              <span>+{sessionWordCount}</span>
            </div>
            {project.dailyGoal > 0 && (
              <>
                <div className="w-16 h-1 bg-[var(--bg-surface-2)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                    style={{ width: `${goalPercent}%` }}
                  />
                </div>
                <span>{goalPercent}%</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Right: save status */}
      <div className="flex items-center gap-1.5">
        {isSaving ? (
          <>
            <Loader2 size={11} className="animate-spin" />
            <span>Guardando...</span>
          </>
        ) : lastSavedAt ? (
          <>
            <Check size={11} className="text-emerald-500" />
            <span>Guardado {timeAgo(lastSavedAt)}</span>
          </>
        ) : null}
      </div>
    </div>
  )
}
