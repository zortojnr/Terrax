import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Bot,
  Search,
  FileText,
  Home,
  Headset,
  Settings,
  Briefcase,
  Mail,
  Phone,
  ChevronDown,
} from 'lucide-react'
import {
  PRODUCT_NAME,
  AI_ASSISTANT_NAME,
  COMPANY_EMAILS,
  COMPANY_PHONES,
  COVERAGE_HUBS,
} from '../../shared/config'
import toast from 'react-hot-toast'

type FAQ = { q: string; a: string }

const faqs: FAQ[] = [
  {
    q: 'Are listings verified with C of O or Governor’s Consent?',
    a: `Yes. Every flagship residence across Lagos and Abuja listed on ${PRODUCT_NAME} undergoes title documentation review prior to publication.`,
  },
  {
    q: 'How do NGN, USD, and GBP equivalents work?',
    a: 'Use the currency toggle in the navigation bar at any time to switch property prices cleanly across Nigerian Naira (₦), US Dollars ($), and British Pounds (£).',
  },
  {
    q: 'Can diaspora buyers book remote virtual inspections?',
    a: 'Yes. Select Schedule Viewing on any property detail page to request either an in-person tour or a guided live video walkthrough.',
  },
  {
    q: 'How does Terrax AI assist buyers and advisors?',
    a: `${AI_ASSISTANT_NAME} answers district questions 24/7, compares Ikoyi, Lekki, Victoria Island, and Abuja portfolios, and prepares inspection shortlists.`,
  },
  {
    q: 'Can agents manage Nigerian tenancy and sales deeds digitally?',
    a: 'Yes. Advisors can draft sales agreements and tenancy deeds from templates, review side-by-side revisions, export PDFs, and capture e-signatures.',
  },
  {
    q: 'What happens if I forget my workspace password?',
    a: 'Visit the Log In page and select Forgot Password to dispatch reset instructions to your registered email.',
  },
  {
    q: 'Which Nigerian districts are actively covered?',
    a: `${PRODUCT_NAME} currently focuses on ${COVERAGE_HUBS.join(', ')}.`,
  },
  {
    q: 'How can brokerages onboard their property inventory?',
    a: 'Reach our Victoria Island desk directly by phone or email, or register an Agent account to explore the listing workspace.',
  },
]

function AccordionItem({ item }: { item: FAQ }) {
  const [open, setOpen] = useState(false)
  const panelId = `faq-panel-${item.q.replace(/\W+/g, '-')}`
  return (
    <div className="surface-card p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="font-semibold text-sm sm:text-base text-[var(--text)]">{item.q}</span>
        <ChevronDown
          className={`shrink-0 text-[var(--text-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
          size={18}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div id={panelId} className="text-[var(--text-secondary)] text-sm mt-3 pt-3 border-t border-[var(--border)] leading-relaxed">
          {item.a}
        </div>
      )}
    </div>
  )
}

export default function Support() {
  const [query, setQuery] = useState('')
  const [fbName, setFbName] = useState('')
  const [fbEmail, setFbEmail] = useState('')
  const [fbMessage, setFbMessage] = useState('')
  const [fbSubmitted, setFbSubmitted] = useState(false)

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return faqs
    return faqs.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
  }, [query])

  const submitFeedback = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fbName.trim() || !fbEmail.trim() || !fbMessage.trim()) {
      toast.error('Please fill in your name, email, and feedback message.')
      return
    }
    setFbSubmitted(true)
    setFbName('')
    setFbEmail('')
    setFbMessage('')
    toast.success('Feedback received! Thank you.')
  }

  return (
    <div className="py-6 sm:py-10 space-y-10">
      {/* Editorial Help Hero */}
      <section className="rounded-[2rem] bg-[#181715] text-white p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Client & Brokerage Support
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Answers For Nigerian Buyers & Advisors
          </h1>
          <p className="text-sm text-white/75 max-w-xl">
            Search guides covering C of O title checks, NGN/USD/GBP conversion, Lagos & Abuja inspections, and digital contracts.
          </p>
          <div className="relative max-w-xl pt-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50"
              size={17}
              aria-hidden="true"
            />
            <label htmlFor="support-search" className="sr-only">
              Search FAQs
            </label>
            <input
              id="support-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search FAQs (e.g. C of O, currency, Ikoyi, contracts)..."
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white/8 border border-white/12 p-6 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent)]/20 text-[var(--accent)] flex items-center justify-center">
            <Bot size={28} />
          </div>
          <div className="font-bold text-white">Instant {AI_ASSISTANT_NAME} Help</div>
          <p className="text-xs sm:text-sm text-white/70">
            Get immediate assistance comparing Ikoyi, Lekki, and Maitama residences.
          </p>
          <Link to="/chat" className="btn-primary text-xs px-5 py-2.5">
            Open Concierge Studio
          </Link>
        </div>
      </section>

      {/* Quick Navigation */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: 'Signature Collection', Icon: Home, to: '/' },
          { title: `${AI_ASSISTANT_NAME} Studio`, Icon: Bot, to: '/chat' },
          { title: 'Schedule Inspection', Icon: Headset, to: '/client/book' },
          { title: 'Client Shortlist', Icon: FileText, to: '/client/dashboard' },
          { title: 'Portal Sign In', Icon: Settings, to: '/login' },
          { title: 'Create Account', Icon: Briefcase, to: '/register' },
        ].map(({ title, Icon, to }) => (
          <motion.div key={title} whileHover={{ y: -2 }}>
            <Link to={to} className="surface-card p-4 flex items-center gap-3 hover:shadow-md transition-shadow">
              <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon size={18} />
              </div>
              <span className="font-semibold text-sm text-[var(--text)]">{title}</span>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* FAQs */}
      <section id="faq" className="space-y-4">
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          Frequently Asked Questions ({filteredFaqs.length})
        </h2>
        {filteredFaqs.length === 0 ? (
          <div className="surface-card p-6 text-center text-sm text-[var(--text-muted)]">
            No FAQ entries match “{query}”. Try another term or ask {AI_ASSISTANT_NAME}.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredFaqs.map((f) => (
              <AccordionItem key={f.q} item={f} />
            ))}
          </div>
        )}
      </section>

      {/* Support Channels */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Email Support', Icon: Mail, text: COMPANY_EMAILS[1] },
          { title: 'Nigeria Desk Hours', Icon: Headset, text: 'Mon–Sat, 8:00 AM – 6:00 PM WAT' },
          { title: 'Direct Line', Icon: Phone, text: COMPANY_PHONES[0] },
        ].map(({ title, Icon, text }) => (
          <div key={title} className="surface-card p-5">
            <div className="flex items-center gap-2 font-bold text-[var(--text)]">
              <Icon className="text-[var(--accent)]" size={17} />
              <span>{title}</span>
            </div>
            <div className="mt-2 text-sm text-[var(--text-muted)]">{text}</div>
          </div>
        ))}
      </section>

      {/* Feedback Form */}
      <section className="surface-card p-6 sm:p-8">
        <form onSubmit={submitFeedback} className="space-y-4">
          <h2 className="text-xl font-bold text-[var(--text)]">Share Platform Feedback</h2>
          {fbSubmitted && (
            <div className="p-3 rounded-xl bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] text-sm font-medium">
              Feedback submitted. Thank you for helping us improve {PRODUCT_NAME}.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={fbName}
              onChange={(e) => setFbName(e.target.value)}
              placeholder="Your name"
              className="h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            />
            <input
              type="email"
              value={fbEmail}
              onChange={(e) => setFbEmail(e.target.value)}
              placeholder="Your email"
              className="h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            />
          </div>
          <textarea
            rows={4}
            value={fbMessage}
            onChange={(e) => setFbMessage(e.target.value)}
            placeholder="How can we make your search or advisory workflow better?"
            className="w-full p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] resize-none"
          />
          <button type="submit" className="btn-primary text-sm px-6">
            Submit Feedback
          </button>
        </form>
      </section>
    </div>
  )
}
