'use client'

import { X } from 'lucide-react'
import { useSettings } from '@/lib/store'
import { cn } from '@/lib/utils'

interface Props {
  onClose: () => void
}

export default function SettingsPanel({ onClose }: Props) {
  const settings = useSettings()

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )

  const Toggle = ({ value, onChange }: { value: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={cn(
        'relative w-10 h-5 rounded-full transition-colors',
        value ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
          value ? 'translate-x-5' : 'translate-x-0.5'
        )}
      />
    </button>
  )

  return (
    <div className="w-72 flex flex-col h-full bg-[var(--bg-surface)] border-l border-[var(--border)]">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
        <h3 className="font-semibold text-[var(--text-primary)]">Preferencias</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[var(--bg-surface-2)] text-[var(--text-muted)]">
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-2">

        {/* Font */}
        <div className="py-3 border-b border-[var(--border)]">
          <span className="text-sm text-[var(--text-secondary)] block mb-2">Tipografía del editor</span>
          <div className="flex gap-2">
            {(['serif', 'sans', 'mono'] as const).map((f) => (
              <button
                key={f}
                onClick={() => settings.setEditorFont(f)}
                className={cn(
                  'flex-1 py-2 px-3 rounded-lg border text-sm transition-all',
                  settings.editorFont === f
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
                )}
                style={{
                  fontFamily: f === 'serif' ? 'Georgia, serif' : f === 'mono' ? 'monospace' : 'sans-serif'
                }}
              >
                {f === 'serif' ? 'Serif' : f === 'sans' ? 'Sans' : 'Mono'}
              </button>
            ))}
          </div>
        </div>

        {/* Font size */}
        <Row label="Tamaño de fuente">
          <div className="flex items-center gap-2">
            <button
              onClick={() => settings.setFontSize(Math.max(14, settings.fontSize - 1))}
              className="w-7 h-7 rounded-md bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)] text-base font-medium"
            >−</button>
            <span className="text-sm font-medium text-[var(--text-primary)] w-8 text-center">{settings.fontSize}px</span>
            <button
              onClick={() => settings.setFontSize(Math.min(28, settings.fontSize + 1))}
              className="w-7 h-7 rounded-md bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)] text-base font-medium"
            >+</button>
          </div>
        </Row>

        {/* Line height */}
        <Row label="Interlineado">
          <div className="flex items-center gap-2">
            <button
              onClick={() => settings.setLineHeight(Math.max(1.2, parseFloat((settings.lineHeight - 0.1).toFixed(1))))}
              className="w-7 h-7 rounded-md bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)] text-base font-medium"
            >−</button>
            <span className="text-sm font-medium text-[var(--text-primary)] w-10 text-center">{settings.lineHeight.toFixed(1)}</span>
            <button
              onClick={() => settings.setLineHeight(Math.min(3, parseFloat((settings.lineHeight + 0.1).toFixed(1))))}
              className="w-7 h-7 rounded-md bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:bg-[var(--border)] text-base font-medium"
            >+</button>
          </div>
        </Row>

        {/* Editor width */}
        <div className="py-3 border-b border-[var(--border)]">
          <span className="text-sm text-[var(--text-secondary)] block mb-2">Ancho del editor</span>
          <div className="grid grid-cols-4 gap-1">
            {(['narrow', 'medium', 'wide', 'full'] as const).map((w) => (
              <button
                key={w}
                onClick={() => settings.setEditorWidth(w)}
                className={cn(
                  'py-1.5 rounded-lg border text-xs transition-all',
                  settings.editorWidth === w
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]'
                )}
              >
                {w === 'narrow' ? 'Estrecho' : w === 'medium' ? 'Medio' : w === 'wide' ? 'Amplio' : 'Completo'}
              </button>
            ))}
          </div>
        </div>

        <Row label="Modo máquina de escribir">
          <Toggle value={settings.typewriterMode} onChange={settings.toggleTypewriterMode} />
        </Row>

        <Row label="Modo enfoque (párrafo)">
          <Toggle value={settings.focusMode} onChange={settings.toggleFocusMode} />
        </Row>

        <Row label="Corrector ortográfico">
          <Toggle value={settings.spellCheck} onChange={settings.toggleSpellCheck} />
        </Row>

        <Row label="Contador de palabras">
          <Toggle
            value={settings.showWordCount}
            onChange={() => settings.updateSettings({ showWordCount: !settings.showWordCount })}
          />
        </Row>

        <Row label="Tiempo de lectura">
          <Toggle
            value={settings.showReadingTime}
            onChange={() => settings.updateSettings({ showReadingTime: !settings.showReadingTime })}
          />
        </Row>

        {/* Autosave interval */}
        <Row label="Guardar automáticamente">
          <select
            value={settings.autosaveInterval}
            onChange={(e) => settings.updateSettings({ autosaveInterval: parseInt(e.target.value) })}
            className="text-sm bg-[var(--bg-surface-2)] border border-[var(--border)] rounded-md px-2 py-1 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value={2}>2 seg</option>
            <option value={3}>3 seg</option>
            <option value={5}>5 seg</option>
            <option value={10}>10 seg</option>
          </select>
        </Row>

      </div>
    </div>
  )
}
