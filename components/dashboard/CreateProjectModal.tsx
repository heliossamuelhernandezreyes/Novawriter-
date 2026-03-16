'use client'

import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { createProject } from '@/lib/db'
import { randomCoverColor } from '@/lib/utils'
import type { Genre, Project } from '@/lib/types'

const GENRES: { value: Genre; label: string }[] = [
  { value: 'fantasy',    label: 'Fantasía' },
  { value: 'sci-fi',     label: 'Ciencia Ficción' },
  { value: 'romance',    label: 'Romance' },
  { value: 'thriller',   label: 'Thriller' },
  { value: 'mystery',    label: 'Misterio' },
  { value: 'horror',     label: 'Terror' },
  { value: 'literary',   label: 'Literaria' },
  { value: 'historical', label: 'Histórica' },
  { value: 'adventure',  label: 'Aventura' },
  { value: 'other',      label: 'Otro' },
]

const COVER_COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#f97316',
  '#10b981','#3b82f6','#ef4444','#f59e0b',
  '#06b6d4','#84cc16',
]

interface Props {
  isOpen: boolean
  onClose: () => void
  onCreated: (project: Project) => void
}

export default function CreateProjectModal({ isOpen, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [genre, setGenre] = useState<Genre>('fantasy')
  const [wordGoal, setWordGoal] = useState('80000')
  const [dailyGoal, setDailyGoal] = useState('500')
  const [coverColor, setCoverColor] = useState(randomCoverColor())
  const [loading, setLoading] = useState(false)

  const handleCreate = async () => {
    if (!title.trim()) return
    setLoading(true)
    try {
      const project = await createProject({
        title: title.trim(),
        description: description.trim(),
        genre,
        coverColor,
        wordGoal: parseInt(wordGoal) || 80000,
        dailyGoal: parseInt(dailyGoal) || 500,
        archived: false,
      })
      onCreated(project)
      resetForm()
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setGenre('fantasy')
    setWordGoal('80000')
    setDailyGoal('500')
    setCoverColor(randomCoverColor())
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Nuevo Proyecto" size="md">
      <div className="flex flex-col gap-5">

        {/* Cover preview + color picker */}
        <div className="flex items-start gap-4">
          <div
            className="w-16 h-24 rounded-lg flex items-center justify-center shadow-md flex-shrink-0"
            style={{ background: coverColor }}
          >
            <BookOpen className="text-white/80" size={24} />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-[var(--text-muted)] mb-2">Color de portada</p>
            <div className="flex flex-wrap gap-2">
              {COVER_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setCoverColor(color)}
                  className="w-7 h-7 rounded-full transition-all hover:scale-110 focus:outline-none"
                  style={{
                    background: color,
                    boxShadow: coverColor === color ? `0 0 0 3px ${color}40, 0 0 0 2px white` : undefined,
                    transform: coverColor === color ? 'scale(1.15)' : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Title */}
        <Input
          label="Título *"
          placeholder="El nombre de tu proyecto..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
        />

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[var(--text-secondary)]">Sinopsis</label>
          <textarea
            placeholder="Breve descripción de tu historia..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-lg text-sm resize-none bg-[var(--bg-surface-2)] border border-[var(--border)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent transition-all"
          />
        </div>

        {/* Genre */}
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-[var(--text-secondary)]">Género</label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value as Genre)}
            className="w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-surface-2)] border border-[var(--border)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent"
          >
            {GENRES.map((g) => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>

        {/* Goals */}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Meta total (palabras)"
            type="number"
            value={wordGoal}
            onChange={(e) => setWordGoal(e.target.value)}
            hint="p.ej. 80,000 para una novela"
          />
          <Input
            label="Meta diaria (palabras)"
            type="number"
            value={dailyGoal}
            onChange={(e) => setDailyGoal(e.target.value)}
            hint="p.ej. 500 palabras/día"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={handleClose}>Cancelar</Button>
          <Button
            onClick={handleCreate}
            loading={loading}
            disabled={!title.trim()}
          >
            Crear proyecto
          </Button>
        </div>
      </div>
    </Modal>
  )
}
