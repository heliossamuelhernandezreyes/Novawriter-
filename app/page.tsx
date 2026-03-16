'use client'

import { useState, useEffect } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Search, BookOpen, Sun, Moon, Coffee, Feather, BarChart3 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { db, getProjectStats } from '@/lib/db'
import { useSettings } from '@/lib/store'
import { cn } from '@/lib/utils'
import ProjectCard from '@/components/dashboard/ProjectCard'
import CreateProjectModal from '@/components/dashboard/CreateProjectModal'
import Button from '@/components/ui/Button'
import type { Project, ProjectStats } from '@/lib/types'

export default function Dashboard() {
  const { theme, setTheme } = useSettings()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statsMap, setStatsMap] = useState<Record<string, ProjectStats>>({})
  const [refreshKey, setRefreshKey] = useState(0)

  const projects = useLiveQuery(
    () => db.projects.where('archived').equals(0).sortBy('updatedAt'),
    [refreshKey]
  )

  // Load stats for all projects
  useEffect(() => {
    if (!projects) return
    const load = async () => {
      const entries = await Promise.all(
        projects.map(async (p) => [p.id, await getProjectStats(p.id)] as const)
      )
      setStatsMap(Object.fromEntries(entries))
    }
    load()
  }, [projects])

  const filtered = projects?.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  ) ?? []

  const totalWords = Object.values(statsMap).reduce((s, st) => s + st.totalWords, 0)
  const totalProjects = projects?.length ?? 0

  const themeIcons = {
    light: <Sun size={16} />,
    dark:  <Moon size={16} />,
    sepia: <Coffee size={16} />,
  }

  const cycleTheme = () => {
    const order = ['light', 'dark', 'sepia'] as const
    const idx = order.indexOf(theme)
    setTheme(order[(idx + 1) % order.length])
  }

  return (
    <div className="min-h-screen bg-[var(--bg-app)]">
      {/* Top nav */}
      <header className="sticky top-0 z-20 bg-[var(--bg-surface)]/80 backdrop-blur-sm border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center">
              <Feather size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg text-[var(--text-primary)] tracking-tight">
              NovaWriter
            </span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-xs relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Buscar proyectos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={cycleTheme}
              title="Cambiar tema"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              {themeIcons[theme]}
            </button>
            <Button onClick={() => setIsCreateOpen(true)} size="sm">
              <Plus size={16} />
              Nuevo proyecto
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Hero / Stats bar */}
        {totalProjects > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 p-6 rounded-2xl bg-[var(--accent)] text-white relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-8 -right-8 w-48 h-48 rounded-full bg-white" />
              <div className="absolute -bottom-12 -left-6 w-36 h-36 rounded-full bg-white" />
            </div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-white/70 text-sm mb-1">Tu biblioteca</p>
                <h1 className="text-2xl font-bold">
                  {totalProjects} {totalProjects === 1 ? 'proyecto' : 'proyectos'}
                </h1>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {(totalWords / 1000).toFixed(1)}k
                  </div>
                  <div className="text-xs text-white/70">palabras totales</div>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                  <BarChart3 size={22} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Empty state */}
        {!projects && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
          </div>
        )}

        {projects && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mb-6">
              <BookOpen size={32} className="text-[var(--accent)]" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
              {search ? 'Sin resultados' : 'Empieza tu primera historia'}
            </h2>
            <p className="text-[var(--text-secondary)] mb-8 max-w-xs">
              {search
                ? 'No hay proyectos que coincidan con tu búsqueda.'
                : 'Crea tu primer proyecto y comienza a escribir hoy.'}
            </p>
            {!search && (
              <Button onClick={() => setIsCreateOpen(true)} size="lg">
                <Plus size={18} />
                Crear primer proyecto
              </Button>
            )}
          </motion.div>
        )}

        {/* Projects grid */}
        {filtered.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                {search ? `Resultados (${filtered.length})` : 'Proyectos recientes'}
              </h2>
            </div>
            <AnimatePresence mode="popLayout">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered
                  .slice()
                  .reverse()
                  .map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      stats={statsMap[project.id] ?? {
                        totalWords: 0, chapterCount: 0, sceneCount: 0,
                        todayWords: 0, weekWords: 0, streak: 0,
                        completionPercent: 0, estimatedReadingTime: 0,
                      }}
                      onDeleted={() => setRefreshKey(k => k + 1)}
                    />
                  ))}
              </div>
            </AnimatePresence>
          </>
        )}
      </main>

      {/* Create modal */}
      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(project) => {
          setIsCreateOpen(false)
          setRefreshKey(k => k + 1)
        }}
      />
    </div>
  )
}
