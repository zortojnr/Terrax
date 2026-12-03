import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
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

  const viewMode: 'photo' | '3d' = searchParams.get('view') === '3d' ? '3d' : 'photo'

  const setViewMode = (mode: 'photo' | '3d') => {
    setSearchParams(mode === '3d' ? { view: '3d' } : {}, { replace: true })
  }

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [id])

  useEffect(() => {
    if (viewMode !== '3d') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        setSearchParams({}, { replace: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [viewMode, setSearchParams])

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
  const in3D = viewMode === '3d'

  const handleToggleSave = () => {
    const next = toggleSavedPropertyId(item.id)
    setSavedIds(next)
    toast.success(next.includes(item.id) ? 'Saved to shortlist' : 'Removed from shortlist')
  }

  return (
    <div className="py-5 sm:py-8 space-y-10">
      {/* Full-Width Sharp-Edged Visual Stage: All Info Directly on Image, Fades Out in 3D View */}
      <section className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] border border-[var(--border-strong)] bg-[#111315] text-white overflow-hidden">
        {/* Base Layer: 3D Walkthrough OR Exterior Residence Image */}
        {in3D ? (
          <Suspense
            fallback={
              <div className="h-[480px] sm:h-[580px] lg:h-[640px] bg-[#111315] text-white flex items-center justify-center text-sm font-semibold">
                Loading interactive 3D walkthrough...
              </div>
            }
          >
            <Building3DTour
              key={item.id}
              property={item}
              autoEnter
              onExit3D={() => setViewMode('photo')}
            />
          </Suspense>
        ) : (
          <img
            src={item.image}
            alt={`${item.name} in ${item.location}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* On-Image Property Info Layer (Fades cleanly out while user is inside 3D View) */}
        <motion.div
          initial={false}
          animate={{ opacity: in3D ? 0 : 1 }}
          transition={{ duration: 0.38, ease: 'easeOut' }}
          aria-hidden={in3D}
          data-testid="property-info-overlay"
          className={`relative z-10 min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex flex-col justify-between p-5 sm:p-8 lg:p-10 bg-gradient-to-t from-black/95 via-black/60 to-black/55 ${
            in3D ? 'pointer-events-none select-none absolute inset-0' : ''
          }`}
        >
          {/* Top Bar Over Image */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider">
                {item.purpose} · {item.type}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/70 backdrop-blur-md border border-white/15 text-emerald-300 text-xs font-semibold">
                <Cpu size={13} />
                {item.aiMatchScore}% AI Fit
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/90 text-[#111315] text-xs font-bold">
                <ShieldCheck size={13} className="text-[var(--ai-accent)]" />
                Title Verified · {item.region}
              </span>
              <span className="px-3 py-1.5 bg-black/70 border border-white/15 text-xs font-semibold text-white">
                {item.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSave}
                tabIndex={in3D ? -1 : 0}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-semibold transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                    : 'bg-black/70 border-white/25 text-white hover:bg-white hover:text-[#111315]'
                }`}
              >
                <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                {isSaved ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => setViewMode('3d')}
                tabIndex={in3D ? -1 : 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
              >
                <Compass size={15} /> 3D View
              </button>
            </div>
          </div>

          {/* Complete Residence Details Over Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end pt-8">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.94] text-white">
                  {item.name}
                </h1>
                <p className="text-sm sm:text-base text-white/85 flex items-center gap-1.5 mt-2">
                  <MapPin size={15} className="text-[var(--accent)] shrink-0" />
                  <span>{item.address}</span>
                </p>
              </div>

              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                {item.overview}
              </p>

              {/* Specs Strip */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-white">
                <span className="inline-flex items-center gap-2">
                  <BedDouble size={16} className="text-[var(--accent)]" /> {item.bedrooms} Bedrooms
                </span>
                <span className="inline-flex items-center gap-2">
                  <Bath size={16} className="text-[var(--accent)]" /> {item.bathrooms} Bathrooms
                </span>
                <span className="inline-flex items-center gap-2">
                  <Maximize2 size={15} className="text-[var(--accent)]" />{' '}
                  {item.areaSqFt.toLocaleString()} Sq Ft
                </span>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {item.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/12 backdrop-blur-xs border border-white/20 text-xs font-medium text-white"
                  >
                    <CheckCircle2 size={12} className="text-emerald-400" />
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* Right On-Image Valuation & Actions Column */}
            <div className="lg:col-span-5 bg-black/65 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                  Asking Valuation ({CURRENCIES[currency].code})
                </div>
                <div className="font-display text-4xl sm:text-5xl font-extrabold tabular-nums text-white leading-none mt-1">
                  {formatPrice(item.priceNGN)}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-white/80 tabular-nums">
                  {ALL_CURRENCIES.filter((c) => c !== currency).map((c) => (
                    <span key={c}>
                      <strong className="text-white">{c}:</strong> {formatCurrency(item.priceNGN, c)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/15 text-xs text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck size={14} className="text-emerald-400" />
                  Advisor: <strong className="text-white">{item.agentName}</strong>
                </span>
                <span>Listed {item.dateAdded}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  tabIndex={in3D ? -1 : 0}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <Compass size={14} /> 3D View
                </button>
                <Link
                  to={`/client/book?property=${encodeURIComponent(item.name)}`}
                  tabIndex={in3D ? -1 : 0}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-white text-[#111315] hover:bg-white/90 text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <CalendarCheck size={14} /> Book Tour
                </Link>
                <Link
                  to="/chat"
                  tabIndex={in3D ? -1 : 0}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-white/30 text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Bot size={14} className="text-emerald-400" /> Ask AI
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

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
              to={`/property/${s.id}`}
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
