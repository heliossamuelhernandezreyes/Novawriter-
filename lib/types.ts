// =============================================
// Core Data Types for NovaWriter
// =============================================

export type Theme = 'light' | 'dark' | 'sepia'
export type NoteType = 'character' | 'world' | 'research' | 'general'
export type Genre =
  | 'fantasy' | 'sci-fi' | 'romance' | 'thriller' | 'mystery'
  | 'horror' | 'literary' | 'historical' | 'adventure' | 'other'

// ---- Project ----
export interface Project {
  id: string
  title: string
  description: string
  genre: Genre
  coverColor: string       // hex color for the cover
  wordGoal: number         // target word count
  dailyGoal: number        // daily words goal
  createdAt: number        // timestamp
  updatedAt: number
  archived: boolean
}

// ---- Chapter ----
export interface Chapter {
  id: string
  projectId: string
  title: string
  synopsis: string
  order: number
  color?: string
  createdAt: number
  updatedAt: number
}

// ---- Scene (document within a chapter) ----
export interface Scene {
  id: string
  projectId: string
  chapterId: string
  title: string
  content: string          // HTML from Tiptap
  wordCount: number
  order: number
  status: 'draft' | 'revised' | 'final'
  pov?: string             // point of view character
  createdAt: number
  updatedAt: number
}

// ---- Notes (character sheets, world building, research) ----
export interface Note {
  id: string
  projectId: string
  type: NoteType
  title: string
  content: string          // HTML from Tiptap
  tags: string[]
  createdAt: number
  updatedAt: number
}

// ---- Writing Statistics ----
export interface DailyStat {
  id: string
  projectId: string
  date: string             // YYYY-MM-DD
  wordsAdded: number
  minutesWritten: number
  sessionsCount: number
}

// ---- App Settings ----
export interface AppSettings {
  theme: Theme
  editorFont: 'serif' | 'sans' | 'mono'
  fontSize: number         // px
  lineHeight: number       // multiplier
  editorWidth: 'narrow' | 'medium' | 'wide' | 'full'
  typewriterMode: boolean  // cursor stays centered
  focusMode: boolean       // dim everything but current paragraph
  spellCheck: boolean
  autosaveInterval: number // seconds
  showWordCount: boolean
  showReadingTime: boolean
}

// ---- UI State (not persisted to DB) ----
export interface EditorState {
  currentProjectId: string | null
  currentChapterId: string | null
  currentSceneId: string | null
  isSidebarOpen: boolean
  isNotesPanelOpen: boolean
  isFocusMode: boolean
  isFullscreen: boolean
  activeNoteTab: NoteType
  searchQuery: string
  sessionWordCount: number    // words added this session
  sessionStartTime: number    // timestamp
  lastSavedAt: number | null
  isSaving: boolean
}

// ---- Computed / Derived ----
export interface ProjectStats {
  totalWords: number
  chapterCount: number
  sceneCount: number
  todayWords: number
  weekWords: number
  streak: number           // consecutive writing days
  completionPercent: number
  estimatedReadingTime: number // minutes
}
