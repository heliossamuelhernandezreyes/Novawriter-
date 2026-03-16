'use client'

import { useState, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'next/navigation'
import { Settings } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { db } from '@/lib/db'
import type { Scene } from '@/lib/types'
import { useEditorStore, useSettings } from '@/lib/store'
import { cn } from '@/lib/utils'
import EditorTopBar from '@/components/editor/EditorTopBar'
import EditorSidebar from '@/components/editor/EditorSidebar'
import TiptapEditor from '@/components/editor/TiptapEditor'
import EditorStatusBar from '@/components/editor/EditorStatusBar'
import NotesPanel from '@/components/editor/NotesPanel'
import SettingsPanel from '@/components/editor/SettingsPanel'
import Tooltip from '@/components/ui/Tooltip'

export default function EditorPage() {
  const params = useParams()
  const projectId = params.id as string
  const [wordCount, setWordCount] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const {
    currentSceneId, isSidebarOpen, isNotesPanelOpen, isFocusMode,
    setCurrentProject, setCurrentScene, setCurrentChapter, resetSession,
  } = useEditorStore()
  const { theme } = useSettings()

  // Load project
  const project = useLiveQuery(() => db.projects.get(projectId), [projectId])

  // Load current scene
  const currentScene = useLiveQuery<Scene | null>(
    () => currentSceneId ? db.scenes.get(currentSceneId).then(s => s ?? null) : Promise.resolve(null),
    [currentSceneId]
  )

  // Auto-select first scene if none selected
  useEffect(() => {
    if (currentSceneId) return
    const autoSelect = async () => {
      const chapters = await db.chapters.where('projectId').equals(projectId).sortBy('order')
      if (chapters.length === 0) return
      const first = chapters[0]
      const scenes = await db.scenes.where('chapterId').equals(first.id).sortBy('order')
      if (scenes.length > 0) {
        setCurrentChapter(first.id)
        setCurrentScene(scenes[0].id)
        setWordCount(scenes[0].wordCount)
      }
    }
    autoSelect()
  }, [projectId, currentSceneId])

  useEffect(() => {
    setCurrentProject(projectId)
    resetSession()
    return () => setCurrentProject(null)
  }, [projectId])

  useEffect(() => {
    if (currentScene) setWordCount(currentScene.wordCount)
  }, [currentScene?.id])

  // Fullscreen via browser API
  const { isFullscreen } = useEditorStore()
  useEffect(() => {
    if (isFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else if (!isFullscreen && document.fullscreenElement) {
      document.exitFullscreen?.()
    }
  }, [isFullscreen])

  if (!project) {
    return (
      <div className="min-h-screen bg-[var(--bg-app)] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'h-screen flex flex-col overflow-hidden bg-[var(--bg-app)]',
        isFocusMode && 'focus-mode'
      )}
    >
      {/* Top bar — hide in focus mode */}
      <AnimatePresence>
        {!isFocusMode && (
          <motion.div
            initial={{ opacity: 0, y: -44 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -44 }}
            transition={{ duration: 0.2 }}
          >
            <EditorTopBar project={project} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left sidebar */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && !isFocusMode && (
            <motion.div
              key="sidebar"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="flex-shrink-0 overflow-hidden"
              style={{ width: 260 }}
            >
              <EditorSidebar projectId={projectId} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editor area */}
        <div
          className={cn(
            'flex-1 flex flex-col overflow-hidden',
            'bg-[var(--editor-bg)]'
          )}
        >
          {currentScene ? (
            <TiptapEditor
              key={currentScene.id}
              scene={currentScene}
              onWordCountChange={setWordCount}
            />
          ) : (
            <EmptyState projectId={projectId} />
          )}
        </div>

        {/* Notes panel */}
        <AnimatePresence initial={false}>
          {isNotesPanelOpen && !isFocusMode && (
            <motion.div
              key="notes"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="flex-shrink-0 overflow-hidden"
              style={{ width: 280 }}
            >
              <NotesPanel projectId={projectId} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings panel */}
        <AnimatePresence initial={false}>
          {settingsOpen && (
            <motion.div
              key="settings"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 288, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="flex-shrink-0 overflow-hidden"
            >
              <SettingsPanel onClose={() => setSettingsOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status bar */}
      <AnimatePresence>
        {!isFocusMode && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.2 }}
            className="flex items-center"
          >
            <EditorStatusBar
              project={project}
              scene={currentScene ?? null}
              wordCount={wordCount}
            />
            {/* Settings toggle */}
            <Tooltip content="Preferencias" side="top">
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={cn(
                  'px-3 py-1.5 border-t border-l border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors bg-[var(--bg-surface)]',
                  settingsOpen && 'text-[var(--accent)]'
                )}
              >
                <Settings size={13} />
              </button>
            </Tooltip>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus mode: click to exit */}
      {isFocusMode && (
        <button
          onClick={useEditorStore.getState().toggleFocusMode}
          className="fixed bottom-6 right-6 text-xs text-[var(--text-muted)] opacity-30 hover:opacity-80 transition-opacity bg-[var(--bg-surface)] px-3 py-1.5 rounded-full border border-[var(--border)]"
        >
          Salir del modo enfoque
        </button>
      )}
    </div>
  )
}

function EmptyState({ projectId }: { projectId: string }) {
  const { setCurrentChapter, setCurrentScene } = useEditorStore()

  const handleCreate = async () => {
    const { createChapter, createScene } = await import('@/lib/db')
    const chapter = await createChapter(projectId, 'Capítulo 1')
    const scene = await createScene(projectId, chapter.id, 'Escena 1')
    setCurrentChapter(chapter.id)
    setCurrentScene(scene.id)
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <div className="text-6xl mb-4">✍️</div>
      <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
        Listo para escribir
      </h2>
      <p className="text-[var(--text-secondary)] mb-6 max-w-xs">
        Selecciona una escena del panel lateral, o crea tu primer capítulo para comenzar.
      </p>
      <button
        onClick={handleCreate}
        className="px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-lg text-sm font-medium transition-colors"
      >
        Crear primer capítulo
      </button>
    </div>
  )
}
