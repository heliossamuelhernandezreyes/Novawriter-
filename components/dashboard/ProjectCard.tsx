'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookOpen, Trash2, MoreVertical, Clock, Target, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { deleteProject } from '@/lib/db'
import { cn, formatDate, formatWordCount, genreLabel } from '@/lib/utils'
import type { Project, ProjectStats } from '@/lib/types'

interface Props {
  project: Project
  stats: ProjectStats
  onDeleted: () => void
}

export default function ProjectCard({ project, stats, onDeleted }: Props) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleOpen = () => {
    router.push(`/editor/${project.id}`)
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteProject(project.id)
      onDeleted()
    } finally {
      setDeleting(false)
    }
  }

  const progressPercent = Math.min(100, stats.completionPercent)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="group relative bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/30 transition-all duration-200 cursor-pointer"
      onClick={handleOpen}
    >
      {/* Cover band */}
      <div
        className="h-2 w-full"
        style={{ background: project.coverColor }}
      />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-10 h-14 rounded-lg flex-shrink-0 flex items-center justify-center shadow-sm"
              style={{ background: project.coverColor }}
            >
              <BookOpen className="text-white/80" size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-[var(--text-primary)] truncate leading-tight">
                {project.title}
              </h3>
              <span className="text-xs text-[var(--text-muted)] mt-0.5 block">
                {genreLabel(project.genre)}
              </span>
            </div>
          </div>

          {/* Menu */}
          <div className="relative flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={cn(
                'p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)] transition-colors',
                'opacity-0 group-hover:opacity-100'
              )}
            >
              <MoreVertical size={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 z-10 w-40 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-lg py-1 animate-scale-in">
                {!confirmDelete ? (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="w-full px-3 py-2 text-left text-sm text-red-500 hover:bg-[var(--bg-surface-2)] flex items-center gap-2"
                  >
                    <Trash2 size={14} />
                    Eliminar
                  </button>
                ) : (
                  <div className="px-3 py-2">
                    <p className="text-xs text-[var(--text-muted)] mb-2">¿Seguro?</p>
                    <div className="flex gap-1">
                      <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex-1 text-xs bg-red-500 hover:bg-red-600 text-white py-1 rounded-md"
                      >
                        {deleting ? '...' : 'Sí'}
                      </button>
                      <button
                        onClick={() => { setConfirmDelete(false); setMenuOpen(false) }}
                        className="flex-1 text-xs bg-[var(--bg-surface-2)] text-[var(--text-secondary)] py-1 rounded-md"
                      >
                        No
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-4 leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Progress bar */}
        {project.wordGoal > 0 && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs text-[var(--text-muted)]">Progreso</span>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {formatWordCount(stats.totalWords)} / {formatWordCount(project.wordGoal)}
              </span>
            </div>
            <div className="h-1.5 bg-[var(--bg-surface-2)] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${progressPercent}%`,
                  background: project.coverColor,
                  opacity: 0.85,
                }}
              />
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat
            icon={<Target size={12} />}
            value={formatWordCount(stats.totalWords)}
            label="palabras"
          />
          <Stat
            icon={<BookOpen size={12} />}
            value={stats.chapterCount.toString()}
            label="capítulos"
          />
          <Stat
            icon={<TrendingUp size={12} />}
            value={`${stats.streak}d`}
            label="racha"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Clock size={11} />
          <span>{formatDate(project.updatedAt)}</span>
        </div>
        {stats.completionPercent > 0 && (
          <span className="text-xs font-medium" style={{ color: project.coverColor }}>
            {progressPercent}%
          </span>
        )}
      </div>
    </motion.div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="bg-[var(--bg-surface-2)] rounded-lg py-2 px-1">
      <div className="flex items-center justify-center gap-1 text-[var(--text-muted)] mb-0.5">
        {icon}
      </div>
      <div className="text-sm font-semibold text-[var(--text-primary)] leading-none">{value}</div>
      <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{label}</div>
    </div>
  )
}
