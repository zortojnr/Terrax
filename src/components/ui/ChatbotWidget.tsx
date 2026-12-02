import { useState } from 'react'
import { Bot, Send, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { AI_ASSISTANT_NAME } from '../../shared/config'

type Message = { id: string; role: 'user' | 'ai'; content: string }

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'ai',
      content: `Hi! I'm ${AI_ASSISTANT_NAME}. I can help craft property ads, review pipeline metrics, and automate documents.`,
    },
  ])
  const [input, setInput] = useState('')

  const send = () => {
    if (!input.trim()) return
    const content = input.trim()
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: 'user', content }])
    setInput('')
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          id: `a-${Date.now()}`,
          role: 'ai',
          content: `Drafted an insight for "${content}". Open AI Marketing or Documents to publish or export.`,
        },
      ])
    }, 500)
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-30 btn-primary rounded-full shadow-glow text-sm"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        <Bot size={18} />
        <span className="font-semibold hidden sm:inline">Ask {AI_ASSISTANT_NAME}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 right-5 z-40 w-[calc(100vw-2.5rem)] sm:w-[360px] dropdown-card rounded-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-muted)]">
              <div className="font-bold text-sm text-[var(--text)] flex items-center gap-2">
                <Bot size={16} className="text-[var(--ai-accent)]" />
                <span>{AI_ASSISTANT_NAME}</span>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-full hover:bg-[var(--overlay-hover)] text-[var(--text-muted)] cursor-pointer"
                onClick={() => setOpen(false)}
                aria-label="Close AI assistant"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[300px] overflow-y-auto space-y-2.5 p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`text-xs sm:text-sm ${
                    m.role === 'ai' ? 'text-[var(--text)]' : 'text-right'
                  }`}
                >
                  <div
                    className={`inline-block px-3 py-2 rounded-xl text-left ${
                      m.role === 'ai'
                        ? 'bg-[var(--surface-muted)] border border-[var(--border)]'
                        : 'bg-[var(--accent)] text-white'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send()
              }}
              className="flex items-center gap-2 p-3 border-t border-[var(--border)]"
            >
              <input
                className="flex-1 h-10 px-3 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs sm:text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="btn-primary h-10 min-h-[40px] px-3.5" aria-label="Send">
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
