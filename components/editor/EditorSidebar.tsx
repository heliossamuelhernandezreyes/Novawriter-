'use client'

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Plus, ChevronRight, ChevronDown, Trash2, FileText,
  BookOpen, Edit2, Check, X, GripVertical
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { db, createChapter, createScene, deleteChapter, deleteScene, updateChapter, updateScene } from '@/lib/db'
import { useEditorStore } from '@/lib/store'
import { cn, formatWordCount, statusColor, statusLabel } from '@/lib/utils'
import type { Chapter, Scene } from '@/lib/types'

interface Props {
  projectId: string
}

export default function EditorSidebar({ projectId }: Props) {
  const { currentSceneId, currentChapterId, setCurrentChapter, setCurrentScene } = useEditorStore()

  const chapters = useLiveQuery(
    () => db.chapters.where('projectId').equals(projectId).sortBy('order'),
    [projectId]
  )

  const scenes = useLiveQuery(
    () => db.scenes.where('projectId').equals(projectId).sortBy('order'),
    [projectId]
  )

  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [addingChapter, setAddingChapter] = useState(false)
  const [addingSceneForChapter, setAddingSceneForChapter] = useState<string | null>(null)
  const [newItemName, setNewItemName] = useState('')

  const toggleChapter = (id: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSelectScene = (chapter: Chapter, scene: Scene) => {
    setCurrentChapter(chapter.id)
    setCurrentScene(scene.id)
    if (!expandedChapters.has(chapter.id)) {
      setExpandedChapters((prev) => new Set([...prev, chapter.id]))
    }
  }

  const handleAddChapter = async () => {
    if (!newItemName.trim()) return
    const ch = await createChapter(projectId, newItemName.trim())
    setExpandedChapters((prev) => new Set([...prev, ch.id]))
    setNewItemName('')
    setAddingChapter(false)
  }

  const handleAddScene = async (chapterId: string) => {
    if (!newItemName.trim()) return
    const scene = await createScene(projectId, chapterId, newItemName.trim())
    setCurrentChapter(chapterId)
    setCurrentScene(scene.id)
    setNewItemName('')
    setAddingSceneForChapter(null)
  }

  const startEdit = (id: string, currentTitle: string) => {
    setEditingId(id)
    setEditValue(currentTitle)
  }

  const commitEdit = async (type: 'chapter' | 'scene', id: string) => {
    if (!editValue.trim()) { setEditingId(null); return }
    if (type === 'chapter') await updateChapter(id, { title: editValue.trim() })
    else await updateScene(id, { title: editValue.trim() })
    setEditingId(null)
  }

  const handleDeleteChapter = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    await deleteChapter(id)
    if (currentChapterId === id) {
      setCurrentChapter(null)
      setCurrentScene(null)
    }
  }

  const handleDeleteScene = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    await deleteScene(id)
    if (currentSceneId === id) setCurrentScene(null)
  }

  const scenesForChapter = (chapterId: string) =>
    (scenes ?? []).filter((s) => s.chapterId === chapterId)

  const totalWords = (scenes ?? []).reduce((sum, s) => sum + s.wordCount, 0)

  return (
    <div className="h-full flex flex-col bg-[var(--bg-sidebar)] border-r border-[var(--border)] select-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border)]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
            Contenido
          </span>
          <button
            onClick={() => { setAddingChapter(true); setNewItemName('') }}
            className="p-1 rounded-md hover:bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            title="Añadir capítulo"
          >
            <Plus size={14} />
          </button>
        </div>
        <div className="text-xs text-[var(--text-muted)]">
          {formatWordCount(totalWords)} palabras · {(chapters ?? []).length} capítulos
        </div>
      </div>

      {/* Chapter list */}
      <div className="flex-1 overflow-y-auto py-2 px-2">

        {/* Add chapter input */}
        <AnimatePresence>
          {addingChapter && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-1 overflow-hidden"
            >
              <div className="flex items-center gap-1 px-2 py-1">
                <input
                  autoFocus
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddChapter()
                    if (e.key === 'Escape') setAddingChapter(false)
                  }}
                  placeholder="Nombre del capítulo..."
                  className="flex-1 text-sm bg-[var(--bg-surface-2)] border border-[var(--accent)] rounded px-2 py-1 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
                <button onClick={handleAddChapter} className="p-1 text-[var(--accent)] hover:text-[var(--accent-hover)]">
                  <Check size={14} />
                </button>
                <button onClick={() => setAddingChapter(false)} className="p-1 text-[var(--text-muted)]">
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(chapters ?? []).map((chapter) => {
          const isExpanded = expandedChapters.has(chapter.id)
          const chapterScenes = scenesForChapter(chapter.id)
          const chapterWords = chapterScenes.reduce((s, sc) => s + sc.wordCount, 0)

          return (
            <div key={chapter.id} className="mb-0.5">
              {/* Chapter row */}
              <div
                className={cn(
                  'group flex items-center gap-1 px-2 py-1.5 rounded-lg cursor-pointer',
                  'hover:bg-[var(--bg-surface-2)] transition-colors',
                  currentChapterId === chapter.id && !currentSceneId && 'bg-[var(--accent-soft)]'
                )}
                onClick={() => toggleChapter(chapter.id)}
              >
                <span className="text-[var(--text-muted)] flex-shrink-0">
                  {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                </span>

                {editingId === chapter.id ? (
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit('chapter', chapter.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    onBlur={() => commitEdit('chapter', chapter.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 text-sm bg-transparent border-b border-[var(--accent)] text-[var(--text-primary)] focus:outline-none"
                  />
                ) : (
                  <span className="flex-1 text-sm font-medium text-[var(--text-primary)] truncate">
                    {chapter.title}
                  </span>
                )}

                <span className="text-[10px] text-[var(--text-muted)] flex-shrink-0 ml-1">
                  {formatWordCount(chapterWords)}
                </span>

                {/* Chapter actions */}
                <div className="hidden group-hover:flex items-center gap-0.5 ml-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); startEdit(chapter.id, chapter.title) }}
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <Edit2 size={11} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setAddingSceneForChapter(chapter.id); setNewItemName('') }}
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--accent)]"
                    title="Añadir escena"
                  >
                    <Plus size={11} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteChapter(e, chapter.id)}
                    className="p-0.5 rounded text-[var(--text-muted)] hover:text-red-500"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>

              {/* Scenes */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden ml-4"
                  >
                    {/* Add scene input */}
                    {addingSceneForChapter === chapter.id && (
                      <div className="flex items-center gap-1 px-2 py-1 mb-0.5">
                        <input
                          autoFocus
                          value={newItemName}
                          onChange={(e) => setNewItemName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddScene(chapter.id)
                            if (e.key === 'Escape') setAddingSceneForChapter(null)
                          }}
                          placeholder="Nombre de la escena..."
                          className="flex-1 text-xs bg-[var(--bg-surface-2)] border border-[var(--accent)] rounded px-2 py-1 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                        />
                        <button onClick={() => handleAddScene(chapter.id)} className="p-1 text-[var(--accent)]">
                          <Check size={12} />
                        </button>
                        <button onClick={() => setAddingSceneForChapter(null)} className="p-1 text-[var(--text-muted)]">
                          <X size={12} />
                        </button>
                      </div>
                    )}

                    {chapterScenes.map((scene) => (
                      <div
                        key={scene.id}
                        className={cn(
                          'group flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer',
                          'hover:bg-[var(--bg-surface-2)] transition-colors',
                          currentSceneId === scene.id && 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        )}
                        onClick={() => handleSelectScene(chapter, scene)}
                      >
                        <FileText
                          size={12}
                          className={cn(
                            'flex-shrink-0',
                            currentSceneId === scene.id ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                          )}
                        />

                        {editingId === scene.id ? (
                          <input
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit('scene', scene.id)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                            onBlur={() => commitEdit('scene', scene.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="flex-1 text-xs bg-transparent border-b border-[var(--accent)] text-[var(--text-primary)] focus:outline-none"
                          />
                        ) : (
                          <span className="flex-1 text-xs text-[var(--text-primary)] truncate">
                            {scene.title}
                          </span>
                        )}

                        <span className="text-[10px] text-[var(--text-muted)] flex-shrink-0">
                          {formatWordCount(scene.wordCount)}
                        </span>

                        <div className="hidden group-hover:flex items-center gap-0.5">
                          <button
                            onClick={(e) => { e.stopPropagation(); startEdit(scene.id, scene.title) }}
                            className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--accent)]"
                          >
                            <Edit2 size={10} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteScene(e, scene.id)}
                            className="p-0.5 rounded text-[var(--text-muted)] hover:text-red-500"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>
                      </div>
                    ))}

                    {chapterScenes.length === 0 && addingSceneForChapter !== chapter.id && (
                      <button
                        onClick={() => { setAddingSceneForChapter(chapter.id); setNewItemName('') }}
                        className="w-full text-xs text-[var(--text-muted)] hover:text-[var(--accent)] px-2 py-1.5 rounded-lg hover:bg-[var(--bg-surface-2)] transition-colors text-left flex items-center gap-1.5"
                      >
                        <Plus size={11} />
                        Añadir escena
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}

        {(chapters ?? []).length === 0 && !addingChapter && (
          <div className="px-3 py-6 text-center">
            <BookOpen size={28} className="mx-auto text-[var(--text-muted)] mb-2" />
            <p className="text-xs text-[var(--text-muted)]">
              Añade tu primer capítulo para empezar
            </p>
            <button
              onClick={() => { setAddingChapter(true); setNewItemName('') }}
              className="mt-2 text-xs text-[var(--accent)] hover:underline"
            >
              + Capítulo
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
