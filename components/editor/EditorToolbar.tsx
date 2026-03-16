'use client'

import { Editor } from '@tiptap/react'
import {
  Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Minus, Highlighter, AlignLeft, AlignCenter,
  AlignRight, Undo, Redo, Type
} from 'lucide-react'
import Tooltip from '@/components/ui/Tooltip'
import { cn } from '@/lib/utils'

interface Props {
  editor: Editor | null
}

export default function EditorToolbar({ editor }: Props) {
  if (!editor) return null

  const btn = (
    action: () => void,
    icon: React.ReactNode,
    label: string,
    active?: boolean,
    disabled?: boolean
  ) => (
    <Tooltip content={label} side="bottom">
      <button
        onClick={action}
        disabled={disabled}
        className={cn(
          'p-1.5 rounded-md transition-colors',
          active
            ? 'bg-[var(--accent)] text-white'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]',
          disabled && 'opacity-30 cursor-not-allowed'
        )}
      >
        {icon}
      </button>
    </Tooltip>
  )

  const divider = () => (
    <div className="w-px h-5 bg-[var(--border)] mx-0.5 flex-shrink-0" />
  )

  return (
    <div className="flex items-center flex-wrap gap-0.5 px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-surface)] min-h-[44px]">
      {/* History */}
      {btn(() => editor.chain().focus().undo().run(), <Undo size={15} />, 'Deshacer (Ctrl+Z)', false, !editor.can().undo())}
      {btn(() => editor.chain().focus().redo().run(), <Redo size={15} />, 'Rehacer (Ctrl+Y)', false, !editor.can().redo())}

      {divider()}

      {/* Headings */}
      {btn(
        () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        <Heading1 size={15} />,
        'Título 1',
        editor.isActive('heading', { level: 1 })
      )}
      {btn(
        () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        <Heading2 size={15} />,
        'Título 2',
        editor.isActive('heading', { level: 2 })
      )}
      {btn(
        () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        <Heading3 size={15} />,
        'Título 3',
        editor.isActive('heading', { level: 3 })
      )}

      {divider()}

      {/* Inline formatting */}
      {btn(
        () => editor.chain().focus().toggleBold().run(),
        <Bold size={15} />,
        'Negrita (Ctrl+B)',
        editor.isActive('bold')
      )}
      {btn(
        () => editor.chain().focus().toggleItalic().run(),
        <Italic size={15} />,
        'Cursiva (Ctrl+I)',
        editor.isActive('italic')
      )}
      {btn(
        () => editor.chain().focus().toggleUnderline().run(),
        <Underline size={15} />,
        'Subrayado (Ctrl+U)',
        editor.isActive('underline')
      )}
      {btn(
        () => editor.chain().focus().toggleStrike().run(),
        <Strikethrough size={15} />,
        'Tachado',
        editor.isActive('strike')
      )}
      {btn(
        () => editor.chain().focus().toggleHighlight().run(),
        <Highlighter size={15} />,
        'Resaltar',
        editor.isActive('highlight')
      )}

      {divider()}

      {/* Lists */}
      {btn(
        () => editor.chain().focus().toggleBulletList().run(),
        <List size={15} />,
        'Lista sin orden',
        editor.isActive('bulletList')
      )}
      {btn(
        () => editor.chain().focus().toggleOrderedList().run(),
        <ListOrdered size={15} />,
        'Lista numerada',
        editor.isActive('orderedList')
      )}

      {divider()}

      {/* Block */}
      {btn(
        () => editor.chain().focus().toggleBlockquote().run(),
        <Quote size={15} />,
        'Cita',
        editor.isActive('blockquote')
      )}
      {btn(
        () => editor.chain().focus().setHorizontalRule().run(),
        <Minus size={15} />,
        'Separador'
      )}

      {divider()}

      {/* Alignment */}
      {btn(
        () => editor.chain().focus().setTextAlign('left').run(),
        <AlignLeft size={15} />,
        'Alinear izquierda',
        editor.isActive({ textAlign: 'left' })
      )}
      {btn(
        () => editor.chain().focus().setTextAlign('center').run(),
        <AlignCenter size={15} />,
        'Centrar',
        editor.isActive({ textAlign: 'center' })
      )}
      {btn(
        () => editor.chain().focus().setTextAlign('right').run(),
        <AlignRight size={15} />,
        'Alinear derecha',
        editor.isActive({ textAlign: 'right' })
      )}
    </div>
  )
}
