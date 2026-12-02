import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Bot, Send, MapPin, Phone, Info, Cpu, Zap, ArrowUpRight } from 'lucide-react'
import { AI_ASSISTANT_NAME, PRODUCT_NAME } from '../../shared/config'
import { PROPERTY_CATALOG } from '../../data/properties'
import { useCurrency } from '../../contexts/CurrencyContext'

type ChatMessage = {
  id: string
  role: 'ai' | 'user'
  text: string
}

const quickReplies = [
  'Show available Nigerian properties',
  'Compare Ikoyi vs Maitama',
  'Schedule a viewing',
  'Convert prices to NGN / USD / GBP',
]

export default function ClientChat() {
  const { formatPrice, currencyMeta } = useCurrency()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'hello',
      role: 'ai',
      text: `Hello! I'm ${AI_ASSISTANT_NAME}, your Nigerian real estate advisor.\n\nAsk me to shortlist properties in Ikoyi, Lekki Phase 1, Victoria Island, or Abuja, compare valuations in ${currencyMeta.code}, or book an inspection.`,
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.scrollTop = containerRef.current.scrollHeight
  }, [messages, typing])

  const buildReply = (text: string): string => {
    const lower = text.toLowerCase()
    if (lower.includes('available') || lower.includes('property') || lower.includes('properties') || lower.includes('nigerian')) {
      const top = PROPERTY_CATALOG.slice(0, 3)
        .map((p) => `• ${p.name} (${p.location}) — ${formatPrice(p.priceNGN)}`)
        .join('\n')
      return `Top curated residences in ${currencyMeta.code}:\n${top}\n\nReturn to Home to browse the full scroll collection by Lagos or Abuja hubs.`
    }
    if (lower.includes('ikoyi') || lower.includes('maitama') || lower.includes('compare')) {
      return `Ikoyi & Banana Island lead Lagos waterfront appreciation with brise-soleil coastal architecture, while Maitama & Asokoro in Abuja offer larger limestone courtyard plots and diplomatic-belt serenity.`
    }
    if (lower.includes('viewing') || lower.includes('schedule') || lower.includes('book')) {
      return `To book a private physical or live-video inspection, head to Schedule Viewing (/client/book) or pick a residence from the Signature Collection.`
    }
    if (lower.includes('currency') || lower.includes('price') || lower.includes('ngn') || lower.includes('usd') || lower.includes('gbp')) {
      return `Currently displaying prices in ${currencyMeta.label}. Toggle seamlessly between NGN (₦), USD ($), and GBP (£) from the top navigation bar.`
    }
    return `Understood — I've noted "${text}". You can explore our Lagos & Abuja residences on Home or reach our Victoria Island desk on +234 800 837 7290.`
  }

  const sendMessage = (value?: string) => {
    const text = (value ?? input).trim()
    if (!text) return
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: buildReply(text),
      }
      setMessages((prev) => [...prev, aiMsg])
      setTyping(false)
    }, 650)
  }

  return (
    <div className="py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[var(--ai-accent)]">
            <Cpu size={13} /> 24/7 Advisory Concierge
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[var(--text)] mt-1">
            {AI_ASSISTANT_NAME} Studio
          </h1>
        </div>
        <Link to="/" className="btn-outline text-xs px-4 py-2">
          Explore Collection
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Chat Surface */}
        <div className="lg:col-span-8 surface-card overflow-hidden flex flex-col h-[540px] sm:h-[600px]">
          <div className="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between bg-[#181715] text-white">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center">
                <Bot size={18} />
              </span>
              <div>
                <div className="text-sm font-bold">{AI_ASSISTANT_NAME}</div>
                <div className="text-[11px] text-emerald-400 font-medium">Lagos & Abuja Portfolio Ready</div>
              </div>
            </div>
            <span className="text-xs font-semibold text-white/75">
              {currencyMeta.label}
            </span>
          </div>

          <div ref={containerRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={
                    m.role === 'ai'
                      ? 'max-w-[85%] rounded-2xl px-4 py-3 bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)]'
                      : 'ml-auto max-w-[85%] rounded-2xl px-4 py-3 bg-[var(--accent)] text-white shadow-xs'
                  }
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                </motion.div>
              ))}
            </AnimatePresence>

            {typing && (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text-muted)]">
                <Bot size={14} className="text-[var(--ai-accent)]" />
                <span>{AI_ASSISTANT_NAME} is analyzing matches...</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-2">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage()
            }}
            className="p-3 sm:p-4 border-t border-[var(--border)] bg-[var(--surface)] flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${AI_ASSISTANT_NAME} about Ikoyi, Lekki, Maitama, or financing...`}
              aria-label="Message input"
              className="flex-1 h-11 px-4 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
            />
            <button type="submit" className="btn-primary px-5 min-h-[44px] text-sm shrink-0">
              <Send size={15} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>

        {/* Advisor Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="surface-card p-5 space-y-3">
            <h2 className="font-bold text-[var(--text)] flex items-center gap-2">
              <Zap size={16} className="text-[var(--accent)]" />
              Advisory Scope
            </h2>
            <ul className="text-sm text-[var(--text-muted)] space-y-2">
              <li>• Filter Lagos & Abuja residences by budget</li>
              <li>• Convert valuations in NGN, USD, and GBP</li>
              <li>• Compare district amenities & match scores</li>
              <li>• Book physical or diaspora virtual tours</li>
            </ul>
          </div>

          <div className="surface-card p-5 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Featured Residences
            </div>
            {PROPERTY_CATALOG.slice(0, 2).map((p) => (
              <Link
                key={p.id}
                to={`/property/${p.id}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
              >
                <img src={p.image} alt={p.name} className="w-12 h-10 rounded-lg object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--text)] truncate">{p.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">{p.location}</div>
                </div>
                <ArrowUpRight size={14} className="text-[var(--text-muted)] shrink-0" />
              </Link>
            ))}
          </div>

          <div className="surface-card p-5 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Direct Links
            </div>
            <Link to="/" className="flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]">
              <MapPin size={15} className="text-[var(--accent)]" /> Browse Nigerian Collection
            </Link>
            <Link to="/client/book" className="flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]">
              <Phone size={15} className="text-[var(--accent)]" /> Book Private Inspection
            </Link>
            <Link to="/support" className="flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]">
              <Info size={15} className="text-[var(--accent)]" /> {PRODUCT_NAME} FAQ & Help
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
