import Dexie, { Table } from 'dexie'
import type { Project, Chapter, Scene, Note, DailyStat } from './types'

export class NovaWriterDB extends Dexie {
  projects!: Table<Project>
  chapters!: Table<Chapter>
  scenes!: Table<Scene>
  notes!: Table<Note>
  dailyStats!: Table<DailyStat>

  constructor() {
    super('NovaWriterDB')

    this.version(1).stores({
      projects:   '&id, title, createdAt, updatedAt, archived',
      chapters:   '&id, projectId, order, createdAt',
      scenes:     '&id, projectId, chapterId, order, createdAt',
      notes:      '&id, projectId, type, createdAt',
      dailyStats: '&id, projectId, date',
    })
  }
}

export const db = new NovaWriterDB()

// =============================================
// Helper utilities
// =============================================

function uuid(): string {
  return crypto.randomUUID()
}

function now(): number {
  return Date.now()
}

// --- Projects ---

export async function createProject(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
  const project: Project = {
    ...data,
    id: uuid(),
    createdAt: now(),
    updatedAt: now(),
  }
  await db.projects.add(project)
  return project
}

export async function updateProject(id: string, data: Partial<Project>): Promise<void> {
  await db.projects.update(id, { ...data, updatedAt: now() })
}

export async function deleteProject(id: string): Promise<void> {
  // Cascade delete
  await db.transaction('rw', [db.projects, db.chapters, db.scenes, db.notes, db.dailyStats], async () => {
    const chapters = await db.chapters.where('projectId').equals(id).toArray()
    for (const ch of chapters) {
      await db.scenes.where('chapterId').equals(ch.id).delete()
    }
    await db.chapters.where('projectId').equals(id).delete()
    await db.notes.where('projectId').equals(id).delete()
    await db.dailyStats.where('projectId').equals(id).delete()
    await db.projects.delete(id)
  })
}

// --- Chapters ---

export async function createChapter(projectId: string, title: string): Promise<Chapter> {
  const existing = await db.chapters.where('projectId').equals(projectId).count()
  const chapter: Chapter = {
    id: uuid(),
    projectId,
    title,
    synopsis: '',
    order: existing,
    createdAt: now(),
    updatedAt: now(),
  }
  await db.chapters.add(chapter)
  return chapter
}

export async function updateChapter(id: string, data: Partial<Chapter>): Promise<void> {
  await db.chapters.update(id, { ...data, updatedAt: now() })
}

export async function deleteChapter(id: string): Promise<void> {
  await db.transaction('rw', [db.chapters, db.scenes], async () => {
    await db.scenes.where('chapterId').equals(id).delete()
    await db.chapters.delete(id)
  })
}

export async function reorderChapters(projectId: string, orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.chapters, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.chapters.update(orderedIds[i], { order: i, updatedAt: now() })
    }
  })
}

// --- Scenes ---

export async function createScene(projectId: string, chapterId: string, title: string): Promise<Scene> {
  const existing = await db.scenes.where('chapterId').equals(chapterId).count()
  const scene: Scene = {
    id: uuid(),
    projectId,
    chapterId,
    title,
    content: '',
    wordCount: 0,
    order: existing,
    status: 'draft',
    createdAt: now(),
    updatedAt: now(),
  }
  await db.scenes.add(scene)
  return scene
}

export async function updateScene(id: string, data: Partial<Scene>): Promise<void> {
  await db.scenes.update(id, { ...data, updatedAt: now() })
}

export async function deleteScene(id: string): Promise<void> {
  await db.scenes.delete(id)
}

export async function reorderScenes(chapterId: string, orderedIds: string[]): Promise<void> {
  await db.transaction('rw', db.scenes, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      await db.scenes.update(orderedIds[i], { order: i, updatedAt: now() })
    }
  })
}

// --- Notes ---

export async function createNote(projectId: string, type: Note['type'], title: string): Promise<Note> {
  const note: Note = {
    id: uuid(),
    projectId,
    type,
    title,
    content: '',
    tags: [],
    createdAt: now(),
    updatedAt: now(),
  }
  await db.notes.add(note)
  return note
}

export async function updateNote(id: string, data: Partial<Note>): Promise<void> {
  await db.notes.update(id, { ...data, updatedAt: now() })
}

export async function deleteNote(id: string): Promise<void> {
  await db.notes.delete(id)
}

// --- Daily Stats ---

export async function recordWords(projectId: string, wordsAdded: number): Promise<void> {
  const date = new Date().toISOString().slice(0, 10) // YYYY-MM-DD
  const existing = await db.dailyStats
    .where('[projectId+date]')
    .equals([projectId, date])
    .first()

  if (existing) {
    await db.dailyStats.update(existing.id, {
      wordsAdded: existing.wordsAdded + wordsAdded,
    })
  } else {
    await db.dailyStats.add({
      id: uuid(),
      projectId,
      date,
      wordsAdded,
      minutesWritten: 0,
      sessionsCount: 1,
    })
  }
}

// --- Project Stats computation ---

export async function getProjectStats(projectId: string) {
  const scenes = await db.scenes.where('projectId').equals(projectId).toArray()
  const chapters = await db.chapters.where('projectId').equals(projectId).toArray()
  const totalWords = scenes.reduce((sum, s) => sum + s.wordCount, 0)

  const today = new Date().toISOString().slice(0, 10)
  const todayStat = await db.dailyStats
    .where('projectId').equals(projectId)
    .and(s => s.date === today)
    .first()

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const weekStats = await db.dailyStats
    .where('projectId').equals(projectId)
    .and(s => s.date >= sevenDaysAgo.toISOString().slice(0, 10))
    .toArray()
  const weekWords = weekStats.reduce((sum, s) => sum + s.wordsAdded, 0)

  // Streak calculation
  const allStats = await db.dailyStats
    .where('projectId').equals(projectId)
    .sortBy('date')
  let streak = 0
  let checkDate = new Date()
  for (let i = allStats.length - 1; i >= 0; i--) {
    const statDate = allStats[i].date
    const expected = checkDate.toISOString().slice(0, 10)
    if (statDate === expected && allStats[i].wordsAdded > 0) {
      streak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }

  const project = await db.projects.get(projectId)
  const completionPercent = project?.wordGoal
    ? Math.min(100, Math.round((totalWords / project.wordGoal) * 100))
    : 0

  return {
    totalWords,
    chapterCount: chapters.length,
    sceneCount: scenes.length,
    todayWords: todayStat?.wordsAdded ?? 0,
    weekWords,
    streak,
    completionPercent,
    estimatedReadingTime: Math.ceil(totalWords / 250),
  }
}
