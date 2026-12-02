import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock, Bot, Headset, Send, Globe } from 'lucide-react'
import {
  PRODUCT_NAME,
  AI_ASSISTANT_NAME,
  COMPANY_NAME,
  COMPANY_ADDRESS,
  COMPANY_PHONES,
  COMPANY_EMAILS,
  COVERAGE_HUBS,
} from '../../shared/config'
import toast from 'react-hot-toast'

export default function ClientContact() {
  const prefersReducedMotion = useReducedMotion()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Name is required'
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Valid email is required'
    }
    if (!phone.trim()) errs.phone = 'Phone is required'
    if (!subject.trim()) errs.subject = 'Subject is required'
    if (!message.trim() || message.trim().length < 10) {
      errs.message = 'Please enter at least 10 characters'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSuccess(true)
    toast.success('Message sent! Our Nigeria advisory desk will respond shortly.')
    setName('')
    setEmail('')
    setPhone('')
    setSubject('')
    setMessage('')
    setTimeout(() => setSuccess(false), 5000)
  }

  return (
    <div className="py-6 sm:py-10 space-y-10">
      {/* Header Banner */}
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2rem] bg-[#181715] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
      >
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Lagos & Abuja Advisory
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight">
            Connect With {PRODUCT_NAME}
          </h1>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">
            Book an executive inspection across Ikoyi, Lekki, Victoria Island, or Maitama, or discuss bespoke portfolio advisory.
          </p>
        </div>
        <Link to="/chat" className="btn-primary text-sm px-6 shrink-0 self-start lg:self-end">
          <Bot size={16} /> Chat With {AI_ASSISTANT_NAME}
        </Link>
      </motion.section>

      {/* Info + Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          {[
            { title: 'Head Office', icon: MapPin, lines: [COMPANY_NAME, COMPANY_ADDRESS] },
            { title: 'Direct Phone (WAT)', icon: Phone, lines: COMPANY_PHONES },
            { title: 'Advisory Email', icon: Mail, lines: COMPANY_EMAILS },
            { title: 'Operating Hours', icon: Clock, lines: ['Monday – Saturday: 8:00 AM – 6:00 PM WAT'] },
          ].map(({ title, icon: Icon, lines }) => (
            <div key={title} className="surface-card p-5">
              <div className="flex items-center gap-2 font-bold text-[var(--text)]">
                <Icon size={17} className="text-[var(--accent)]" />
                <span>{title}</span>
              </div>
              <div className="mt-2 space-y-1 text-sm text-[var(--text-muted)]">
                {lines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={onSubmit} className="lg:col-span-7 surface-card p-6 sm:p-8 space-y-4" noValidate>
          <h2 className="text-xl font-bold text-[var(--text)]">Send an Advisory Inquiry</h2>

          {success && (
            <div
              role="status"
              aria-live="polite"
              className="p-3.5 rounded-xl bg-[var(--ai-accent-soft)] border border-[var(--ai-accent)]/30 text-[var(--ai-accent)] text-sm font-medium"
            >
              Thank you for reaching out. Our team will get back to you shortly.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Full Name *
              </label>
              <input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.ng"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Phone Number *
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Subject *
              </label>
              <input
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Private inspection / Investment brief"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              />
              {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Message *
            </label>
            <textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="Tell us your preferred Lagos or Abuja district and budget..."
              className="w-full p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)] resize-none"
            />
            {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary text-sm px-6">
              <Send size={15} />
              Send Message
            </button>
          </div>
        </form>
      </section>

      {/* Regional Hubs */}
      <section className="surface-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            <Globe size={14} /> Active Nigerian Coverage
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {COVERAGE_HUBS.map((hub) => (
              <span
                key={hub}
                className="px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-medium text-[var(--text)]"
              >
                {hub}
              </span>
            ))}
          </div>
        </div>
        <a
          href={`mailto:${COMPANY_EMAILS[0]}?subject=${encodeURIComponent(`${PRODUCT_NAME} Support`)}`}
          rel="noopener noreferrer"
          className="btn-outline text-sm shrink-0"
        >
          <Headset size={16} /> Email Advisory
        </a>
      </section>
    </div>
  )
}
