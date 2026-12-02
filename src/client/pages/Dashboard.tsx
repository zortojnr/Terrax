import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Calendar, Bell, Cpu, ArrowRight, Trash2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCurrency } from '../../contexts/CurrencyContext'
import { PROPERTY_CATALOG } from '../../data/properties'
import { getSavedPropertyIds, toggleSavedPropertyId, getViewings } from '../../utils/clientStore'
import { AI_ASSISTANT_NAME } from '../../shared/config'

export default function ClientDashboard() {
  const { user } = useAuth()
  const { formatPrice } = useCurrency()
  const [savedIds, setSavedIds] = useState<string[]>(getSavedPropertyIds)
  const [viewings] = useState(getViewings)

  const savedProperties = PROPERTY_CATALOG.filter((p) => savedIds.includes(p.id))

  const handleRemoveSaved = (id: string) => {
    setSavedIds(toggleSavedPropertyId(id))
  }

  return (
    <div className="py-6 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Welcome back, {user?.firstName || 'Client'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Manage your saved properties, upcoming tours, and {AI_ASSISTANT_NAME} recommendations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/" className="btn-outline text-xs px-4 py-2">
            Explore Residences
          </Link>
          <Link to="/client/book" className="btn-primary text-xs px-4 py-2">
            Book Viewing
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <Bookmark size={20} />
          </div>
          <div>
            <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">
              {savedProperties.length}
            </div>
            <div className="text-xs text-[var(--text-muted)]">Saved Properties</div>
          </div>
        </div>

        <div className="surface-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] flex items-center justify-center">
            <Calendar size={20} />
          </div>
          <div>
            <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">
              {viewings.length}
            </div>
            <div className="text-xs text-[var(--text-muted)]">Scheduled Viewings</div>
          </div>
        </div>

        <div className="surface-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[var(--surface-muted)] text-[var(--text)] flex items-center justify-center border border-[var(--border)]">
            <Bell size={20} />
          </div>
          <div>
            <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">2</div>
            <div className="text-xs text-[var(--text-muted)]">AI Price Alerts</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Properties */}
        <div className="lg:col-span-7 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text)]">Saved Shortlist</h2>
            <Link to="/" className="text-xs font-semibold text-[var(--accent)] hover:underline">
              Browse more
            </Link>
          </div>

          {savedProperties.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] text-center space-y-2">
              <p className="text-sm text-[var(--text-muted)]">
                No saved properties yet. Tap the bookmark icon on any listing to save it here.
              </p>
              <Link to="/" className="btn-outline text-xs px-4 py-2">
                Discover Listings
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {savedProperties.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-16 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/property/${p.id}`}
                        className="text-sm font-bold text-[var(--text)] hover:text-[var(--accent)] truncate block"
                      >
                        {p.name}
                      </Link>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {p.location} · {formatPrice(p.priceNGN)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link to={`/property/${p.id}`} className="btn-outline text-xs px-3 py-1.5 min-h-[34px]">
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemoveSaved(p.id)}
                      aria-label={`Remove ${p.name}`}
                      className="p-2 rounded-full text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Appointments & AI Tip */}
        <div className="lg:col-span-5 space-y-5">
          <div className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text)]">Upcoming Viewings</h2>
              <Link to="/client/book" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                + New
              </Link>
            </div>
            {viewings.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No upcoming appointments yet.</p>
            ) : (
              <div className="space-y-3">
                {viewings.map((v) => (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text)] truncate">
                        {v.propertyName}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">Date: {v.date}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] shrink-0">
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface-card p-6 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ai-accent)]">
              <Cpu size={13} /> {AI_ASSISTANT_NAME} Insight
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Properties with high energy efficiency and smart-lock security are closing 22% faster this quarter.
            </p>
            <Link to="/chat" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline">
              Ask {AI_ASSISTANT_NAME} for matches <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
