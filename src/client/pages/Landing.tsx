import { useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  Bot,
  Compass,
  Cpu,
  FileSignature,
  LineChart,
  MapPin,
  Megaphone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  ArrowRight,
  ArrowDown,
  Building2,
  BedDouble,
  Bath,
  Maximize2,
} from 'lucide-react'
import { PROPERTY_CATALOG } from '../../data/properties'
import type { PropertyListing } from '../../data/properties'
import { useCurrency } from '../../contexts/CurrencyContext'
import { CURRENCIES, formatCurrency, PRODUCT_NAME, AI_ASSISTANT_NAME } from '../../shared/config'
import type { CurrencyCode } from '../../shared/config'
import { EASE_OUT_EXPO } from '../../shared/motion'
import { getSavedPropertyIds, toggleSavedPropertyId } from '../../utils/clientStore'
import toast from 'react-hot-toast'

type SortOption = 'ai' | 'newest' | 'price_asc' | 'price_desc'

const WHY_TERRAX = [
  {
    step: '01',
    title: 'Intelligent Property Discovery',
    description:
      'Match buyers and diaspora investors to verified Lagos & Abuja residences in seconds with live NGN, USD, and GBP equivalents.',
    icon: Compass,
  },
  {
    step: '02',
    title: '24/7 Advisory Concierge',
    description:
      'Answer buyer questions, compare neighborhoods like Ikoyi and Maitama, and book private inspections automatically.',
    icon: Bot,
  },
  {
    step: '03',
    title: 'Automated Campaign Studio',
    description:
      'Generate tailored listing copy and investor briefs for social channels and property portals in one click.',
    icon: Megaphone,
  },
  {
    step: '04',
    title: 'Smart Deeds & E-Signatures',
    description:
      'Draft tenancy and purchase agreements, compare redline revisions, export PDFs, and capture verified digital signatures.',
    icon: FileSignature,
  },
  {
    step: '05',
    title: 'Predictive Market Telemetry',
    description:
      'Monitor inquiry velocity, conversion funnels, and portfolio yield across prime Nigerian residential districts.',
    icon: LineChart,
  },
  {
    step: '06',
    title: 'Dedicated Role Workspaces',
    description:
      'Purpose-built portals for property buyers, sales advisors, and agency directors backed by role-based access.',
    icon: ShieldCheck,
  },
]

const CORRIDORS = [
  {
    region: 'Lagos',
    title: 'Lagos Coastal Luxury',
    districts: 'Ikoyi · Banana Island · Lekki Phase 1 · Victoria Island',
    summary:
      'Waterfront villas, cantilevered concrete duplexes, and lagoon sky penthouses engineered for high coastal yields.',
    image: '/images/properties/victoria-island-penthouse.jpg',
    tag: 'Island & Peninsula',
  },
  {
    region: 'Abuja',
    title: 'Abuja Diplomatic Belt',
    districts: 'Maitama · Asokoro · Guzape Ridge',
    summary:
      'Expansive limestone courtyard mansions, travertine diplomatic estates, and hillside terraced residences.',
    image: '/images/properties/maitama-courtyard-residence.jpg',
    tag: 'Federal Capital',
  },
]

const AI_QUICK_PROMPTS = ['Infinity Pool', 'Ikoyi', 'Smart', 'Travertine', 'Sky Terrace']
const EQUIV_CURRENCIES: CurrencyCode[] = ['NGN', 'USD', 'GBP']

interface ScrollStackCardProps {
  item: PropertyListing
  index: number
  total: number
  isSaved: boolean
  currency: CurrencyCode
  formatPrice: (
    valueInNGN: number,
    options?: { compact?: boolean; maximumFractionDigits?: number }
  ) => string
  onToggleSave: (e: React.MouseEvent, id: string, name: string) => void
  prefersReducedMotion: boolean | null
}

function ScrollStackCard({
  item,
  index,
  total,
  isSaved,
  currency,
  formatPrice,
  onToggleSave,
  prefersReducedMotion,
}: ScrollStackCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 80px', 'end 80px'],
  })

  // Subtly scale & dim a pinned sharp-edged box as the next box glides over it
  const scale = useTransform(scrollYProgress, [0, 1], [1, prefersReducedMotion ? 1 : 0.955])
  const veilOpacity = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : 0.28])

  const primaryValue =
    item.purpose === 'Rent' && item.monthlyNGN ? item.monthlyNGN : item.priceNGN
  const altCurrency = EQUIV_CURRENCIES.find((c) => c !== currency) ?? 'USD'
  const indexLabel = String(index + 1).padStart(2, '0')
  const totalLabel = String(total).padStart(2, '0')
  const stickyTopPx = 76 + Math.min(index, 5) * 10

  return (
    <div
      ref={cardRef}
      style={{
        top: `${stickyTopPx}px`,
        zIndex: index + 1,
      }}
      className="sticky mb-12 sm:mb-20 last:mb-0"
    >
      <motion.article
        style={{ scale }}
        className="group relative w-full rounded-none overflow-hidden border border-white/15 bg-[#121211] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.55)] origin-top"
      >
        <Link
          to={`/property/${item.id}?view=3d`}
          className="block relative h-[420px] sm:h-[500px] lg:h-[560px] w-full overflow-hidden rounded-none"
        >
          <img
            src={item.image}
            alt={`${item.name}, ${item.type} in ${item.location}`}
            loading={index < 2 ? 'eager' : 'lazy'}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />

          {/* Architectural contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/35 to-black/35" />

          {/* Subtle depth veil when next card glides over */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: veilOpacity }}
            className="absolute inset-0 bg-black pointer-events-none"
          />

          {/* Top Edge Sharp Metadata Bar */}
          <div className="absolute top-0 inset-x-0 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 bg-[#181715]/90 border border-white/15 text-white text-[11px] font-bold tracking-[0.16em] uppercase">
                {indexLabel} / {totalLabel} · {item.location}
              </span>
              <span className="px-3 py-1.5 bg-[var(--accent)] text-white text-[11px] font-bold tracking-wider uppercase">
                {item.purpose} · {item.type}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/70 border border-white/15 text-emerald-300 text-[11px] font-semibold">
                <Cpu size={12} /> {item.aiMatchScore}% Fit
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => onToggleSave(e, item.id, item.name)}
              aria-label={isSaved ? `Remove ${item.name} from shortlist` : `Save ${item.name}`}
              aria-pressed={isSaved}
              className={`w-10 h-10 rounded-none flex items-center justify-center border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[#181715]/85 border-white/25 text-white hover:bg-white hover:text-[#181715]'
              }`}
            >
              <Bookmark size={16} className={isSaved ? 'fill-current' : ''} />
            </button>
          </div>

          {/* Bottom Architectural Details Plinth Directly on Image */}
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.94] text-white">
                {item.name}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 flex items-center gap-1.5">
                <MapPin size={14} className="text-[var(--accent)] shrink-0" />
                <span>{item.address}</span>
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-medium text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble size={14} className="text-[var(--accent)]" /> {item.bedrooms} Bedrooms
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bath size={14} className="text-[var(--accent)]" /> {item.bathrooms} Bathrooms
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 size={13} className="text-[var(--accent)]" />{' '}
                  {item.areaSqFt.toLocaleString()} Sq Ft
                </span>
              </div>

              <div className="hidden sm:flex flex-wrap gap-1.5 pt-1">
                {item.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-white/10 backdrop-blur-xs border border-white/15 text-[11px] font-medium text-white/90"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/15 shrink-0">
              <div className="lg:text-right">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                  {item.purpose === 'Rent' ? 'Monthly Lease' : 'Asking Valuation'} ({CURRENCIES[currency].code})
                </div>
                <div className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-white leading-none mt-1">
                  {formatPrice(primaryValue)}
                </div>
                <div className="text-[11px] text-white/70 tabular-nums mt-1">
                  ≈ {formatCurrency(primaryValue, altCurrency)} ({altCurrency})
                </div>
              </div>

              <span className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--accent)] group-hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider transition-colors rounded-none shrink-0">
                Inspect Building <ArrowRight size={14} />
              </span>
            </div>
          </div>
        </Link>
      </motion.article>
    </div>
  )
}

export default function ClientLanding() {
  const prefersReducedMotion = useReducedMotion()
  const { currency, formatPrice, currencyMeta } = useCurrency()

  const [purpose, setPurpose] = useState<'All' | 'Buy' | 'Rent'>('All')
  const [propertyType, setPropertyType] = useState<string>('All')
  const [priceBracket, setPriceBracket] = useState<'all' | 'under150m' | '150to220m' | 'over220m'>('all')
  const [regionFilter, setRegionFilter] = useState<string>('All')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('ai')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [savedIds, setSavedIds] = useState<string[]>(getSavedPropertyIds)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const items = PROPERTY_CATALOG.filter((item) => {
      if (purpose !== 'All' && item.purpose !== purpose) return false
      if (propertyType !== 'All' && item.type !== propertyType) return false
      if (regionFilter !== 'All' && item.region !== regionFilter) return false
      if (priceBracket === 'under150m' && item.priceNGN >= 150000000) return false
      if (
        priceBracket === '150to220m' &&
        (item.priceNGN < 150000000 || item.priceNGN > 220000000)
      ) {
        return false
      }
      if (priceBracket === 'over220m' && item.priceNGN <= 220000000) return false
      if (q) {
        const hay = `${item.name} ${item.location} ${item.region} ${item.type} ${item.overview} ${item.highlights.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...items].sort((a, b) => {
      if (sortBy === 'price_asc') return a.priceNGN - b.priceNGN
      if (sortBy === 'price_desc') return b.priceNGN - a.priceNGN
      if (sortBy === 'newest') return b.dateAdded.localeCompare(a.dateAdded)
      return b.aiMatchScore - a.aiMatchScore
    })
  }, [purpose, propertyType, priceBracket, regionFilter, query, sortBy])

  const handleToggleSave = (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault()
    e.stopPropagation()
    const next = toggleSavedPropertyId(id)
    setSavedIds(next)
    const saved = next.includes(id)
    toast.success(saved ? `Saved "${name}" to your shortlist` : `Removed "${name}" from shortlist`)
  }

  return (
    <div className="pb-14">
      {/* Clean Typographic Architectural Hero */}
      <section className="relative pt-10 sm:pt-16 pb-6">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
          className="max-w-4xl space-y-6"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: EASE_OUT_EXPO }}
            className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]"
          >
            <span className="w-6 h-[2px] bg-[var(--accent)]" aria-hidden="true" />
            <span>AI Real Estate Platform · NGN · USD · GBP</span>
          </motion.div>

          <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase leading-[0.91] tracking-tight text-[var(--text)]">
            <motion.span
              className="block"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_EXPO }}
            >
              Where AI Meets{' '}
            </motion.span>
            <motion.span
              className="block text-[var(--accent)]"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: EASE_OUT_EXPO }}
            >
              Modern Real Estate
            </motion.span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.26, ease: EASE_OUT_EXPO }}
            className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed"
          >
            {PRODUCT_NAME} is an AI powered real estate platform built to unify smart property discovery,
            interactive 3D building walkthroughs, and automated agency workflows in one seamless workspace.
            Compare curated residences across{' '}
            <strong className="font-semibold text-[var(--text)]">Nigeria and global buyer currencies</strong>{' '}
            ({currencyMeta.code}), consult {AI_ASSISTANT_NAME} anytime, generate marketing campaigns, and manage
            digital contracts with predictive market insights.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: EASE_OUT_EXPO }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <a href="#signature-collection" className="btn-primary text-sm px-6">
              Explore Collection
              <ArrowDown size={16} />
            </a>
            <Link to="/chat" className="btn-outline text-sm px-5">
              <Bot size={16} className="text-[var(--ai-accent)]" />
              Ask {AI_ASSISTANT_NAME}
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] px-2 py-2 transition-colors"
            >
              <Building2 size={15} />
              Agent & Admin Demo
            </Link>
          </motion.div>
        </motion.div>

        {/* Architectural Filter & Search Dock */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.36, ease: EASE_OUT_EXPO }}
          className="mt-10 surface-card p-3.5 sm:p-4 shadow-md"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-2">
              <label
                htmlFor="landing-purpose"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 px-1"
              >
                Looking For
              </label>
              <select
                id="landing-purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as 'All' | 'Buy' | 'Rent')}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              >
                <option value="All">Buy or Rent</option>
                <option value="Buy">Acquire Property</option>
                <option value="Rent">Executive Lease</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="landing-type"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 px-1"
              >
                Architecture
              </label>
              <select
                id="landing-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              >
                <option value="All">All Types</option>
                <option value="Villa">Villa</option>
                <option value="Residence">Residence</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Duplex">Duplex</option>
                <option value="House">House</option>
                <option value="Estate">Estate</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="landing-price"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 px-1"
              >
                Budget ({currencyMeta.code})
              </label>
              <select
                id="landing-price"
                value={priceBracket}
                onChange={(e) =>
                  setPriceBracket(
                    e.target.value as 'all' | 'under150m' | '150to220m' | 'over220m'
                  )
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              >
                <option value="all">Any Budget</option>
                <option value="under150m">
                  Under {formatPrice(150000000, { compact: true })}
                </option>
                <option value="150to220m">
                  {formatPrice(150000000, { compact: true })} to{' '}
                  {formatPrice(220000000, { compact: true })}
                </option>
                <option value="over220m">
                  Above {formatPrice(220000000, { compact: true })}
                </option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="landing-location"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 px-1"
              >
                Market Hub
              </label>
              <select
                id="landing-location"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
              >
                <option value="All">All Nigerian Hubs</option>
                <option value="Lagos">Lagos</option>
                <option value="Abuja">Abuja</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="landing-search"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 px-1"
              >
                Search Portfolio
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <input
                    id="landing-search"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ikoyi, Lekki, Maitama..."
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Toggle quick AI tags"
                  aria-expanded={showAdvancedFilters}
                  onClick={() => setShowAdvancedFilters((v) => !v)}
                  className={`inline-flex items-center justify-center h-11 w-11 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                    showAdvancedFilters
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <SlidersHorizontal size={16} />
                </button>
              </div>
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="mt-3 pt-3 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)] inline-flex items-center gap-1 mr-1">
                <Cpu size={13} className="text-[var(--ai-accent)]" /> Quick Tags:
              </span>
              {AI_QUICK_PROMPTS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setQuery(query === tag ? '' : tag)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    query.toLowerCase() === tag.toLowerCase()
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--surface-muted)] text-[var(--text)] border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {tag}
                </button>
              ))}
              {(purpose !== 'All' ||
                propertyType !== 'All' ||
                priceBracket !== 'all' ||
                regionFilter !== 'All' ||
                query) && (
                <button
                  type="button"
                  onClick={() => {
                    setPurpose('All')
                    setPropertyType('All')
                    setPriceBracket('all')
                    setRegionFilter('All')
                    setQuery('')
                  }}
                  className="ml-auto text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </motion.div>
      </section>

      {/* Scroll-Stacking Sharp-Edged Collection */}
      <section id="signature-collection" className="pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Scroll Deck · Lagos & Abuja Architecture
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[var(--text)]">
                Signature Nigerian Collection
              </h2>
              <span className="px-3 py-1 border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-xs font-bold uppercase tracking-wider">
                {filtered.length} {filtered.length === 1 ? 'Residence' : 'Residences'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <label htmlFor="landing-sort" className="text-[var(--text-muted)] font-medium">
              Sort:
            </label>
            <select
              id="landing-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3.5 py-2 border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
            >
              <option value="ai">Featured Rank</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-3 rounded-none">
            <p className="text-lg font-semibold text-[var(--text)]">
              No residences match those exact filters.
            </p>
            <p className="text-sm text-[var(--text-muted)]">
              Clear your filters or ask {AI_ASSISTANT_NAME} for off-market matches across Lagos and Abuja.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPurpose('All')
                  setPropertyType('All')
                  setPriceBracket('all')
                  setRegionFilter('All')
                  setQuery('')
                }}
                className="btn-outline text-sm"
              >
                Clear Filters
              </button>
              <Link to="/chat" className="btn-primary text-sm">
                Ask {AI_ASSISTANT_NAME}
              </Link>
            </div>
          </div>
        ) : (
          <div className="relative">
            {filtered.map((item, idx) => (
              <ScrollStackCard
                key={item.id}
                item={item}
                index={idx}
                total={filtered.length}
                isSaved={savedIds.includes(item.id)}
                currency={currency}
                formatPrice={formatPrice}
                onToggleSave={handleToggleSave}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        )}
      </section>

      {/* Prime Nigerian Corridors Showcase */}
      <section className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {CORRIDORS.map((c) => (
          <div
            key={c.region}
            className="group relative overflow-hidden border border-[var(--border)] bg-[var(--surface)] min-h-[300px] sm:min-h-[340px] flex items-end shadow-sm"
          >
            <img
              src={c.image}
              alt={c.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
            <div className="relative p-6 sm:p-8 text-white space-y-2.5 w-full">
              <span className="inline-block px-3 py-1 bg-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider">
                {c.tag}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight">
                {c.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 max-w-md">{c.summary}</p>
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-white/75">{c.districts}</span>
                <button
                  type="button"
                  onClick={() => {
                    setRegionFilter(c.region)
                    document.getElementById('signature-collection')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Filter {c.region} <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Editorial Capabilities Section */}
      <section className="mt-16 border border-[var(--border)] bg-[var(--surface)] px-6 sm:px-10 py-12 sm:py-14 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--border)] pb-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)] mb-2">
              Architecture & Advisory
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[var(--text)]">
              Why {PRODUCT_NAME}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md leading-relaxed">
            Built specifically for Nigerian buyers, diaspora investors, and premier brokerages operating across Lagos and Abuja.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_TERRAX.map(({ step, title, description, icon: Icon }) => (
            <motion.div
              key={title}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="border border-[var(--border)] bg-[var(--surface-muted)] p-6 transition-shadow hover:shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 bg-[var(--surface)] border border-[var(--border)] text-[var(--accent)] flex items-center justify-center">
                    <Icon size={19} />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-[var(--text-muted)]/50">
                    {step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--text)]">{title}</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">{description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dark Architectural Acquisition Band */}
      <section className="mt-16 overflow-hidden bg-[#181715] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-xl">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            Private Advisory · Lagos & Abuja
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
            Ready For A Private Inspection?
          </h2>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">
            Schedule an in-person tour or virtual walkthrough from anywhere in the world with instant NGN, USD, and GBP pricing clarity.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/chat" className="btn-primary text-sm px-6 py-3">
            Consult {AI_ASSISTANT_NAME}
            <ArrowRight size={16} />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Create Account
          </Link>
        </div>
      </section>
    </div>
  )
}
