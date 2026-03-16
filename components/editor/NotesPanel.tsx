'use client'

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Trash2, User, Globe, Search, FileText, X, Check, Edit2 } from 'lucide-react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { db, createNote, updateNote, deleteNote } from '@/lib/db'
import { useEditorStore } from '@/lib/store'
import { cn, timeAgo } from '@/lib/utils'
import type { Note, NoteType } from '@/lib/types'

const NOTE_TABS: { type: NoteType; label: string; icon: React.ReactNode }[] = [
  { type: 'character', label: 'Personajes', icon: <User size={13} /> },
  { type: 'world',     label: 'Mundo',      icon: <Globe size={13} /> },
  { type: 'research',  label: 'Investigación', icon: <Search size={13} /> },
  { type: 'general',   label: 'General',    icon: <FileText size={13} /> },
]

interface Props {
  projectId: string
}

function NoteEditor({ note, onClose }: { note: Note; onClose: () => void }) {
  const [title, setTitle] = useState(note.title)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Escribe tus notas aquí...' }),
    ],
    content: note.content || '',
    onUpdate: ({ editor }) => {
      updateNote(note.id, { content: editor.getHTML() })
    },
  })

  const handleTitleBlur = () => {
    if (title.trim() && title !== note.title) {
      updateNote(note.id, { title: title.trim() })
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)]">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          className="flex-1 text-sm font-medium bg-transparent text-[var(--text-primary)] focus:outline-none border-b border-transparent focus:border-[var(--accent)]"
        />
        <button onClick={onClose} className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]">
          <X size={14} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="tiptap-editor text-sm" style={{ fontSize: '14px', lineHeight: 1.7 }}>
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  )
}

export default function NotesPanel({ projectId }: Props) {
  const { activeNoteTab, setActiveNoteTab } = useEditorStore()
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)

  const notes = useLiveQuery(
    () => db.notes
      .where('projectId').equals(projectId)
      .and(n => n.type === activeNoteTab)
      .reverse()
      .sortBy('updatedAt'),
    [projectId, activeNoteTab]
  )

  const selectedNote = notes?.find(n => n.id === selectedNoteId) ?? null

  const handleCreate = async () => {
    const note = await createNote(projectId, activeNoteTab, 'Nueva nota')
    setSelectedNoteId(note.id)
  }

  const handleDelete = async (id: string) => {
    await deleteNote(id)
    if (selectedNoteId === id) setSelectedNoteId(null)
  }

  return (
    <div className="h-full flex flex-col bg-[var(--bg-sidebar)] border-l border-[var(--border)]">
      {/* Tab bar */}
      <div className="border-b border-[var(--border)] px-2 pt-3 pb-0">
        <div className="flex gap-0.5">
          {NOTE_TABS.map((tab) => (
            <button
              key={tab.type}
              onClick={() => { setActiveNoteTab(tab.type); setSelectedNoteId(null) }}
              className={cn(
                'flex items-center gap-1.5 px-2 py-1.5 text-xs rounded-t-md transition-colors border-b-2',
                activeNoteTab === tab.type
                  ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
              )}
            >
              {tab.icon}
              <span className="hidden xl:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {selectedNote ? (
        <NoteEditor note={selectedNote} onClose={() => setSelectedNoteId(null)} />
      ) : (
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)]">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              {NOTE_TABS.find(t => t.type === activeNoteTab)?.label}
            </span>
            <button
              onClick={handleCreate}
              className="p-1 rounded-md hover:bg-[var(--bg-surface-2)] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
              title="Nueva nota"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Notes list */}
          <div className="flex-1 overflow-y-auto py-2 px-2">
            {(notes ?? []).length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-[var(--text-muted)] mb-3">
                  Sin notas aún
                </p>
                <button
                  onClick={handleCreate}
                  className="text-xs text-[var(--accent)] hover:underline"
                >
                  + Crear nota
                </button>
              </div>
            ) : (
              (notes ?? []).map((note) => (
                <div
                  key={note.id}
                  className="group flex items-start gap-2 px-2 py-2 rounded-lg hover:bg-[var(--bg-surface-2)] cursor-pointer transition-colors mb-0.5"
                  onClick={() => setSelectedNoteId(note.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {note.title}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      {timeAgo(note.updatedAt)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(note.id) }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-[var(--text-muted)] hover:text-red-500 transition-all flex-shrink-0"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
