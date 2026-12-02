import { useState } from 'react'
import { MessageCircle, Send, X, Bot } from 'lucide-react'
import { AI_ASSISTANT_NAME } from '../shared/config'
import { useCurrency } from '../contexts/CurrencyContext'

type MiniMsg = { id: string; role: 'ai' | 'user'; text: string }

export default function ClientChatAssistant() {
  const { currencyMeta } = useCurrency()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<MiniMsg[]>([
    {
      id: 'init',
      role: 'ai',
      text: `Hi! I'm ${AI_ASSISTANT_NAME}. Ask about listings, pricing in ${currencyMeta.code}, or viewing slots.`,
    },
  ])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    const userMsg: MiniMsg = { id: `u-${Date.now()}`, role: 'user', text }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'ai',
          text: `Thanks for asking about "${text}". Explore residences on Home or open /chat for full AI guidance.`,
        },
      ])
    }, 450)
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open && (
        <button
          type="button"
          className="rounded-full h-12 px-4 inline-flex items-center gap-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold shadow-glow transition-transform hover:scale-105 cursor-pointer"
          onClick={() => setOpen(true)}
          aria-label={`Open ${AI_ASSISTANT_NAME} chat`}
        >
          <MessageCircle size={18} />
          <span className="text-sm hidden sm:inline">Ask {AI_ASSISTANT_NAME}</span>
        </button>
      )}
      {open && (
        <div className="w-[calc(100vw-2.5rem)] sm:w-80 dropdown-card rounded-2xl overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <div className="flex items-center gap-2 font-bold text-sm text-[var(--text)]">
              <Bot size={16} className="text-[var(--ai-accent)]" />
              <span>{AI_ASSISTANT_NAME}</span>
            </div>
            <button
              type="button"
              className="p-1.5 rounded-full hover:bg-[var(--overlay-hover)] text-[var(--text-muted)] cursor-pointer"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={16} />
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto p-3 space-y-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`text-xs leading-relaxed px-3 py-2 rounded-xl ${
                  m.role === 'ai'
                    ? 'bg-[var(--surface-muted)] text-[var(--text)] mr-6'
                    : 'bg-[var(--accent)] text-white ml-6'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={handleSend} className="p-3 border-t border-[var(--border)] flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 h-9 px-3 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              placeholder="Ask a question..."
            />
            <button type="submit" className="btn-primary h-9 min-h-[36px] px-3 text-xs" aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
