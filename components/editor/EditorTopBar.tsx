'use client'

import { useRouter } from 'next/navigation'
import {
  ArrowLeft, PanelLeft, BookMarked, Focus, Sun, Moon, Coffee,
  Settings, Maximize2, Minimize2, FileDown, NotebookPen
} from 'lucide-react'
import { useEditorStore, useSettings } from '@/lib/store'
import Tooltip from '@/components/ui/Tooltip'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/types'

interface Props {
  project: Project
}

export default function EditorTopBar({ project }: Props) {
  const router = useRouter()
  const {
    isSidebarOpen, toggleSidebar,
    isNotesPanelOpen, toggleNotesPanel,
    isFocusMode, toggleFocusMode,
    isFullscreen, toggleFullscreen,
  } = useEditorStore()
  const { theme, setTheme } = useSettings()

  const themeOrder = ['light', 'dark', 'sepia'] as const
  const cycleTheme = () => {
    const idx = themeOrder.indexOf(theme)
    setTheme(themeOrder[(idx + 1) % themeOrder.length])
  }

  const themeIcon = { light: <Sun size={15} />, dark: <Moon size={15} />, sepia: <Coffee size={15} /> }

  const iconBtn = (
    action: () => void,
    icon: React.ReactNode,
    label: string,
    active?: boolean
  ) => (
    <Tooltip content={label} side="bottom">
      <button
        onClick={action}
        className={cn(
          'p-2 rounded-lg transition-colors',
          active
            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
        )}
      >
        {icon}
      </button>
    </Tooltip>
  )

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-surface)] h-12">
      {/* Left */}
      <div className="flex items-center gap-1">
        <Tooltip content="Volver al inicio" side="bottom">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition-colors mr-1"
          >
            <ArrowLeft size={16} />
          </button>
        </Tooltip>

        {/* Project title */}
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded flex-shrink-0"
            style={{ background: project.coverColor }}
          />
          <span className="text-sm font-medium text-[var(--text-primary)] max-w-48 truncate">
            {project.title}
          </span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-0.5">
        {iconBtn(toggleSidebar, <PanelLeft size={15} />, 'Barra lateral', isSidebarOpen)}
        {iconBtn(toggleNotesPanel, <BookMarked size={15} />, 'Notas', isNotesPanelOpen)}
        {iconBtn(toggleFocusMode, <Focus size={15} />, 'Modo enfoque', isFocusMode)}
        {iconBtn(cycleTheme, themeIcon[theme], 'Cambiar tema')}
        {iconBtn(toggleFullscreen, isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />, isFullscreen ? 'Salir pantalla completa' : 'Pantalla completa')}
      </div>
    </div>
  )
}
