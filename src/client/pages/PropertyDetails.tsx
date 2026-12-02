import { Suspense, lazy, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Cpu,
  Bookmark,
  CalendarCheck,
  Bot,
  CheckCircle2,
  UserCheck,
  ShieldCheck,
  ArrowUpRight,
  Compass,
  Image as ImageIcon,
} from 'lucide-react'
import { PROPERTY_CATALOG } from '../../data/properties'
import { useCurrency } from '../../contexts/CurrencyContext'
import { CURRENCIES, formatCurrency } from '../../shared/config'
import type { CurrencyCode } from '../../shared/config'
import { getSavedPropertyIds, toggleSavedPropertyId } from '../../utils/clientStore'
import toast from 'react-hot-toast'

const Building3DTour = lazy(() => import('../../components/ui/Building3DTour'))

const ALL_CURRENCIES: CurrencyCode[] = ['NGN', 'USD', 'GBP']

export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { currency, formatPrice } = useCurrency()
  const [savedIds, setSavedIds] = useState<string[]>(getSavedPropertyIds)

  const viewMode: '3d' | 'photo' = searchParams.get('view') === 'photo' ? 'photo' : '3d'

  const setViewMode = (mode: '3d' | 'photo') => {
    setSearchParams(mode === '3d' ? { view: '3d' } : { view: 'photo' }, { replace: true })
  }

  const item = useMemo(
    () => PROPERTY_CATALOG.find((p) => p.id === id) ?? null,
    [id]
  )

  const siblings = useMemo(
    () => PROPERTY_CATALOG.filter((p) => p.id !== id).slice(0, 3),
    [id]
  )

  if (!item) {
    return (
      <div className="py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold uppercase text-[var(--text)]">
          Property Not Found
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          The listing you requested could not be found or has been archived.
        </p>
        <Link to="/" className="btn-primary text-sm">
          Back to Collection
        </Link>
      </div>
    )
  }

  const isSaved = savedIds.includes(item.id)

  const handleToggleSave = () => {
    const next = toggleSavedPropertyId(item.id)
    setSavedIds(next)
    toast.success(next.includes(item.id) ? 'Saved to shortlist' : 'Removed from shortlist')
  }

  return (
    <div className="py-6 sm:py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Main Interactive 3D Walkthrough / Architectural Frame */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 space-y-4"
        >
          {/* Mode Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <div
              role="group"
              aria-label="Inspect building view mode"
              className="inline-flex border border-[var(--border)] bg-[var(--surface)] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Compass size={14} /> 3D Inside Tour
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  viewMode === 'photo'
                    ? 'bg-[#181715] text-white dark:bg-white dark:text-[#181715]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <ImageIcon size={14} /> Exterior Photo
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
              {isSaved ? 'Saved' : 'Save Residence'}
            </button>
          </div>

          {viewMode === '3d' ? (
            <Suspense
              fallback={
                <div className="h-[380px] sm:h-[470px] lg:h-[520px] border border-[var(--border)] bg-[#141413] text-white flex items-center justify-center text-sm font-semibold">
                  Loading 3D interior walkthrough...
                </div>
              }
            >
              <Building3DTour key={item.id} property={item} autoEnter />
            </Suspense>
          ) : (
            <div className="surface-card overflow-hidden relative rounded-none">
              <img
                src={item.image}
                alt={`${item.name} in ${item.location}`}
                className="w-full h-[380px] sm:h-[470px] lg:h-[520px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
              <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/70 backdrop-blur-md text-white text-xs font-semibold">
                  <Cpu size={13} className="text-emerald-400" />
                  {item.aiMatchScore}% Property Fit
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/90 text-[#111315] text-xs font-bold">
                  <ShieldCheck size={13} className="text-[var(--ai-accent)]" />
                  Title Verified · {item.region}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider shadow-lg cursor-pointer"
              >
                <Compass size={14} /> Step Inside 3D View
              </button>
            </div>
          )}

          {/* Architectural Brief Block */}
          <div className="surface-card p-6 space-y-3">
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              Architectural Overview
            </div>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {item.overview}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              {item.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-medium text-[var(--text)]"
                >
                  <CheckCircle2 size={13} className="text-[var(--ai-accent)]" />
                  {h}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Sticky Dossier Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="lg:col-span-5 surface-card p-6 sm:p-7 space-y-6 lg:sticky lg:top-24"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                {item.purpose} · {item.type}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]">
                {item.status}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)] mt-1.5">
              {item.name}
            </h1>
            <p className="text-sm text-[var(--text-muted)] flex items-center gap-1.5 mt-1.5">
              <MapPin size={14} className="text-[var(--accent)] shrink-0" />
              {item.address}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Valuation ({CURRENCIES[currency].code})
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--text)]">
              {formatPrice(item.priceNGN)}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)]">
              {ALL_CURRENCIES.filter((c) => c !== currency).map((c) => (
                <div key={c} className="text-xs text-[var(--text-muted)] tabular-nums">
                  <span className="font-semibold text-[var(--text)]">{c}:</span>{' '}
                  {formatCurrency(item.priceNGN, c)}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
              <BedDouble size={18} className="mx-auto text-[var(--accent)]" />
              <div className="text-sm font-bold text-[var(--text)] mt-1">{item.bedrooms}</div>
              <div className="text-[11px] text-[var(--text-muted)]">Bedrooms</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
              <Bath size={18} className="mx-auto text-[var(--accent)]" />
              <div className="text-sm font-bold text-[var(--text)] mt-1">{item.bathrooms}</div>
              <div className="text-[11px] text-[var(--text-muted)]">Bathrooms</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
              <Maximize2 size={18} className="mx-auto text-[var(--accent)]" />
              <div className="text-sm font-bold text-[var(--text)] mt-1">
                {item.areaSqFt.toLocaleString()}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">Sq Ft</div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck size={14} className="text-[var(--ai-accent)]" />
              Advisor: <strong className="text-[var(--text)]">{item.agentName}</strong>
            </span>
            <span>Listed {item.dateAdded}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Link
              to={`/client/book?property=${encodeURIComponent(item.name)}`}
              className="btn-primary text-sm w-full"
            >
              <CalendarCheck size={16} />
              Schedule Viewing
            </Link>
            <Link to="/chat" className="btn-outline text-sm w-full">
              <Bot size={16} className="text-[var(--ai-accent)]" />
              Ask Terrax AI
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Location & Market Yield Band */}
      <motion.section
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.14 }}
        className="rounded-none bg-[#181715] text-white p-7 sm:p-9 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Nigerian Corridor Profile
          </div>
          <h2 className="font-display text-3xl font-extrabold uppercase mt-1">{item.location}</h2>
          <p className="text-sm text-white/75 mt-2 leading-relaxed">
            High-demand residential corridor in {item.region} backed by verified C of O / Governor&apos;s Consent documentation and strong capital appreciation.
          </p>
        </div>
        <div className="p-5 bg-white/5 border border-white/10">
          <div className="text-xs text-white/65">Estimated Demand Index</div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">High · 9.2 / 10</div>
          <p className="text-xs text-white/65 mt-1.5">
            Driven by verified buyer inquiries across local and diaspora buyers.
          </p>
        </div>
        <div className="p-5 bg-white/5 border border-white/10">
          <div className="text-xs text-white/65">Estimated Monthly Lease</div>
          <div className="text-2xl font-extrabold tabular-nums text-white mt-1">
            {item.monthlyNGN ? formatPrice(item.monthlyNGN) : 'Upon Request'}
          </div>
          <p className="text-xs text-white/65 mt-1.5">
            Switch currency in the top bar anytime (NGN / USD / GBP).
          </p>
        </div>
      </motion.section>

      {/* Sibling Properties */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            More Nigerian Residences
          </h2>
          <Link to="/" className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] hover:underline">
            View Collection
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {siblings.map((s) => (
            <Link
              key={s.id}
              to={`/property/${s.id}?view=3d`}
              className="group surface-card rounded-none overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={s.image}
                  alt={s.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[var(--text)] truncate group-hover:text-[var(--accent)]">
                    {s.name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate">{s.location}</div>
                </div>
                <span className="text-xs font-extrabold tabular-nums text-[var(--text)] inline-flex items-center gap-1 shrink-0">
                  {formatPrice(s.priceNGN, { compact: true })}
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
