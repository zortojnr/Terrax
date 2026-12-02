import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarCheck, CheckCircle2 } from 'lucide-react'
import { PROPERTY_CATALOG } from '../../data/properties'
import { addViewing } from '../../utils/clientStore'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function ClientBook() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const preselectedProperty = searchParams.get('property') || PROPERTY_CATALOG[0].name

  const [propertyName, setPropertyName] = useState(preselectedProperty)
  const [date, setDate] = useState('')
  const [name, setName] = useState(user ? `${user.firstName} ${user.lastName}` : '')
  const [email, setEmail] = useState(user?.email || '')
  const [notes, setNotes] = useState('')
  const [booked, setBooked] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !date) {
      toast.error('Please enter your name, email, and preferred date.')
      return
    }
    const matched = PROPERTY_CATALOG.find((p) => p.name === propertyName)
    addViewing({
      propertyId: matched?.id,
      propertyName,
      name: name.trim(),
      email: email.trim(),
      date,
      notes: notes.trim(),
    })
    setBooked(true)
    toast.success('Viewing scheduled!')
  }

  return (
    <div className="py-6 sm:py-10">
      <div className="surface-card p-6 sm:p-8 max-w-xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <CalendarCheck size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text)]">Schedule a Viewing</h1>
            <p className="text-xs text-[var(--text-muted)]">
              Book a private in-person or virtual tour.
            </p>
          </div>
        </div>

        {booked ? (
          <div className="p-5 rounded-2xl bg-[var(--ai-accent-soft)] border border-[var(--ai-accent)]/30 space-y-3">
            <div className="flex items-center gap-2 font-bold text-[var(--ai-accent)]">
              <CheckCircle2 size={18} /> Viewing Confirmed
            </div>
            <p className="text-sm text-[var(--text)]">
              Your viewing for <strong>{propertyName}</strong> on <strong>{date}</strong> has been saved to your dashboard.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => void navigate('/client/dashboard')}
                className="btn-primary text-xs px-4 py-2"
              >
                Go to My Dashboard
              </button>
              <button
                type="button"
                onClick={() => setBooked(false)}
                className="btn-outline text-xs px-4 py-2"
              >
                Book Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="book-property" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Property
              </label>
              <select
                id="book-property"
                value={propertyName}
                onChange={(e) => setPropertyName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              >
                {PROPERTY_CATALOG.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} — {p.location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="book-name" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Full Name *
              </label>
              <input
                id="book-name"
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="book-email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Email *
                </label>
                <input
                  id="book-email"
                  type="email"
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="book-date" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Preferred Date *
                </label>
                <input
                  id="book-date"
                  type="date"
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="book-notes" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Notes
              </label>
              <textarea
                id="book-notes"
                rows={3}
                className="w-full p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)] resize-none"
                placeholder="Preferred time window or virtual tour request"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary text-sm px-6">
                Confirm Viewing
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
