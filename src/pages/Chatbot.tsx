import { useState } from 'react'
import { Bot, Zap, Save } from 'lucide-react'
import { AI_ASSISTANT_NAME } from '../shared/config'
import toast from 'react-hot-toast'

export default function ChatbotPage() {
  const [tone, setTone] = useState<'Consultative' | 'Executive' | 'Friendly'>('Consultative')
  const [autoQualify, setAutoQualify] = useState(true)
  const [greeting, setGreeting] = useState(
    `Hello! I'm ${AI_ASSISTANT_NAME}. Ask me to match properties or book a private viewing.`
  )

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`${AI_ASSISTANT_NAME} configuration saved.`)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          AI Studio Configuration
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Configure {AI_ASSISTANT_NAME} behavior across client discovery and lead qualification.
        </p>
      </div>

      <form onSubmit={handleSave} className="surface-card p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] flex items-center justify-center">
            <Bot size={20} />
          </div>
          <div>
            <div className="font-bold text-[var(--text)]">{AI_ASSISTANT_NAME} Persona</div>
            <div className="text-xs text-[var(--text-muted)]">Applies to public chat & floating assistant</div>
          </div>
        </div>

        <div>
          <label htmlFor="ai-tone" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Response Tone
          </label>
          <select
            id="ai-tone"
            value={tone}
            onChange={(e) => setTone(e.target.value as 'Consultative' | 'Executive' | 'Friendly')}
            className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
          >
            <option value="Consultative">Consultative & Analytical</option>
            <option value="Executive">Executive & Concise</option>
            <option value="Friendly">Warm & Conversational</option>
          </select>
        </div>

        <div>
          <label htmlFor="ai-greeting" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Default Greeting
          </label>
          <textarea
            id="ai-greeting"
            rows={3}
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            className="w-full p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] resize-none"
          />
        </div>

        <label className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
              <Zap size={14} className="text-[var(--ai-accent)]" /> Auto-Qualify Viewing Leads
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Capture budget bracket and preferred currency during chat
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoQualify}
            onChange={(e) => setAutoQualify(e.target.checked)}
            className="w-4 h-4 accent-[var(--accent)]"
          />
        </label>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs px-5">
            <Save size={15} /> Save AI Settings
          </button>
        </div>
      </form>
    </div>
  )
}
