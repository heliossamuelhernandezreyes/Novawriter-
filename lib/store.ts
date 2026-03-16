import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings, EditorState, NoteType, Theme } from './types'

// =============================================
// App Settings Store (persisted)
// =============================================

const defaultSettings: AppSettings = {
  theme: 'light',
  editorFont: 'serif',
  fontSize: 18,
  lineHeight: 1.8,
  editorWidth: 'medium',
  typewriterMode: false,
  focusMode: false,
  spellCheck: true,
  autosaveInterval: 3,
  showWordCount: true,
  showReadingTime: true,
}

interface SettingsStore extends AppSettings {
  setTheme: (theme: Theme) => void
  setEditorFont: (font: AppSettings['editorFont']) => void
  setFontSize: (size: number) => void
  setLineHeight: (height: number) => void
  setEditorWidth: (width: AppSettings['editorWidth']) => void
  toggleTypewriterMode: () => void
  toggleFocusMode: () => void
  toggleSpellCheck: () => void
  updateSettings: (settings: Partial<AppSettings>) => void
}

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setTheme: (theme) => set({ theme }),
      setEditorFont: (editorFont) => set({ editorFont }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLineHeight: (lineHeight) => set({ lineHeight }),
      setEditorWidth: (editorWidth) => set({ editorWidth }),
      toggleTypewriterMode: () => set((s) => ({ typewriterMode: !s.typewriterMode })),
      toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
      toggleSpellCheck: () => set((s) => ({ spellCheck: !s.spellCheck })),
      updateSettings: (settings) => set(settings),
    }),
    { name: 'novawriter-settings' }
  )
)

// =============================================
// Editor UI State Store (not persisted)
// =============================================

const defaultEditorState: EditorState = {
  currentProjectId: null,
  currentChapterId: null,
  currentSceneId: null,
  isSidebarOpen: true,
  isNotesPanelOpen: false,
  isFocusMode: false,
  isFullscreen: false,
  activeNoteTab: 'character',
  searchQuery: '',
  sessionWordCount: 0,
  sessionStartTime: Date.now(),
  lastSavedAt: null,
  isSaving: false,
}

interface EditorStore extends EditorState {
  setCurrentProject: (projectId: string | null) => void
  setCurrentChapter: (chapterId: string | null) => void
  setCurrentScene: (sceneId: string | null) => void
  toggleSidebar: () => void
  openSidebar: () => void
  closeSidebar: () => void
  toggleNotesPanel: () => void
  toggleFocusMode: () => void
  toggleFullscreen: () => void
  setActiveNoteTab: (tab: NoteType) => void
  setSearchQuery: (query: string) => void
  addSessionWords: (count: number) => void
  resetSession: () => void
  setSaving: (saving: boolean) => void
  setLastSaved: (time: number) => void
}

export const useEditorStore = create<EditorStore>()((set) => ({
  ...defaultEditorState,
  setCurrentProject: (currentProjectId) =>
    set({ currentProjectId, currentChapterId: null, currentSceneId: null }),
  setCurrentChapter: (currentChapterId) =>
    set({ currentChapterId, currentSceneId: null }),
  setCurrentScene: (currentSceneId) => set({ currentSceneId }),
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  openSidebar: () => set({ isSidebarOpen: true }),
  closeSidebar: () => set({ isSidebarOpen: false }),
  toggleNotesPanel: () => set((s) => ({ isNotesPanelOpen: !s.isNotesPanelOpen })),
  toggleFocusMode: () =>
    set((s) => ({
      isFocusMode: !s.isFocusMode,
      isSidebarOpen: s.isFocusMode, // restore sidebar when leaving focus mode
    })),
  toggleFullscreen: () => set((s) => ({ isFullscreen: !s.isFullscreen })),
  setActiveNoteTab: (activeNoteTab) => set({ activeNoteTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  addSessionWords: (count) =>
    set((s) => ({ sessionWordCount: s.sessionWordCount + count })),
  resetSession: () =>
    set({ sessionWordCount: 0, sessionStartTime: Date.now() }),
  setSaving: (isSaving) => set({ isSaving }),
  setLastSaved: (lastSavedAt) => set({ lastSavedAt }),
}))
