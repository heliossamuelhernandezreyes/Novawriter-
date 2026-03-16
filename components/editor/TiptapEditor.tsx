'use client'

import { useEffect, useCallback, useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import Typography from '@tiptap/extension-typography'
import FocusExtension from '@tiptap/extension-focus'
import { updateScene } from '@/lib/db'
import { useEditorStore, useSettings } from '@/lib/store'
import { countWordsFromHtml, debounce } from '@/lib/utils'
import { cn } from '@/lib/utils'
import EditorToolbar from './EditorToolbar'
import type { Scene } from '@/lib/types'

interface Props {
  scene: Scene
  onWordCountChange?: (count: number) => void
}

const WIDTH_CLASSES = {
  narrow: 'max-w-xl',
  medium: 'max-w-2xl',
  wide:   'max-w-4xl',
  full:   'max-w-none',
}

export default function TiptapEditor({ scene, onWordCountChange }: Props) {
  const {
    isFocusMode, isFullscreen, setSaving, setLastSaved, addSessionWords
  } = useEditorStore()

  const {
    editorFont, fontSize, lineHeight, editorWidth,
    typewriterMode, focusMode, spellCheck,
    autosaveInterval, showWordCount, showReadingTime,
  } = useSettings()

  const prevWordCount = useRef(scene.wordCount)
  const sceneIdRef = useRef(scene.id)

  // Debounced save
  const saveContent = useCallback(
    debounce(async (html: string, sceneId: string) => {
      setSaving(true)
      const wordCount = countWordsFromHtml(html)
      await updateScene(sceneId, { content: html, wordCount })
      setSaving(false)
      setLastSaved(Date.now())
    }, autosaveInterval * 1000) as (html: string, sceneId: string) => void,
    [autosaveInterval, setSaving, setLastSaved]
  )

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: false }),
      CharacterCount,
      Placeholder.configure({
        placeholder: 'Empieza a escribir tu historia...',
        emptyEditorClass: 'is-editor-empty',
      }),
      Typography,
      FocusExtension.configure({ className: 'has-focus', mode: 'shallowest' }),
    ],
    content: scene.content || '',
    editorProps: {
      attributes: {
        class: 'ProseMirror focus:outline-none',
        spellcheck: spellCheck ? 'true' : 'false',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const wc = editor.storage.characterCount?.words() ?? countWordsFromHtml(html)
      onWordCountChange?.(wc)

      // Track session words delta
      const delta = wc - prevWordCount.current
      if (delta > 0) addSessionWords(delta)
      prevWordCount.current = wc

      saveContent(html, sceneIdRef.current)
    },
  })

  // Load new scene content when scene changes
  useEffect(() => {
    if (!editor || scene.id === sceneIdRef.current && editor.getHTML() === scene.content) return
    sceneIdRef.current = scene.id
    prevWordCount.current = scene.wordCount

    editor.commands.setContent(scene.content || '', false)
    editor.commands.focus('end')
  }, [scene.id, editor])

  const editorStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: lineHeight,
  }

  const containerClasses = cn(
    isFocusMode || focusMode ? 'focus-mode' : '',
    typewriterMode ? 'typewriter-mode' : ''
  )

  const fontClass = {
    serif: '',
    sans: 'font-sans',
    mono: 'font-mono',
  }[editorFont]

  return (
    <div className={cn('flex flex-col h-full', containerClasses)}>
      {/* Toolbar — hidden in full focus mode */}
      {!isFocusMode && (
        <EditorToolbar editor={editor} />
      )}

      {/* Scrollable editor area */}
      <div className="flex-1 overflow-y-auto">
        <div
          className={cn(
            'mx-auto px-8 py-12',
            WIDTH_CLASSES[editorWidth]
          )}
        >
          <div
            className={cn('tiptap-editor', fontClass)}
            style={editorStyle}
          >
            <EditorContent editor={editor} />
          </div>
        </div>
      </div>
    </div>
  )
}
