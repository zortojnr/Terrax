import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  MapPin,
  Search,
  Cpu,
  BedDouble,
  Bath,
  Maximize2,
  ArrowUpRight,
} from 'lucide-react'
import { PROPERTY_CATALOG } from '../../data/properties'
import { useCurrency } from '../../contexts/CurrencyContext'
import { getSavedPropertyIds, toggleSavedPropertyId } from '../../utils/clientStore'
import { fadeSlideUp, staggerContainer } from '../../shared/motion'
import toast from 'react-hot-toast'

const DISTRICT_CHIPS = ['All', 'Lagos', 'Abuja', 'Ikoyi', 'Lekki', 'Victoria Island', 'Maitama', 'Asokoro', 'Guzape']

export default function ClientProperties() {
  const prefersReducedMotion = useReducedMotion()
  const { formatPrice, currencyMeta } = useCurrency()
  const [query, setQuery] = useState('')
  const [districtChip, setDistrictChip] = useState('All')
  const [type, setType] = useState('')
  const [purpose, setPurpose] = useState('')
  const [maxPriceNGN, setMaxPriceNGN] = useState<number | ''>('')
  const [savedIds, setSavedIds] = useState<string[]>(getSavedPropertyIds)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROPERTY_CATALOG.filter((p) => {
      const matchesChip =
        districtChip === 'All' ||
        p.region.toLowerCase() === districtChip.toLowerCase() ||
        p.location.toLowerCase().includes(districtChip.toLowerCase())
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.region.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.highlights.some((h) => h.toLowerCase().includes(q))
      const matchesType = !type || p.type === type
      const matchesPurpose = !purpose || p.purpose === purpose
      const matchesPrice = !maxPriceNGN || p.priceNGN <= Number(maxPriceNGN)
      return matchesChip && matchesQ && matchesType && matchesPurpose && matchesPrice
    })
  }, [districtChip, query, type, purpose, maxPriceNGN])

  const handleSave = (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault()
    e.stopPropagation()
    const next = toggleSavedPropertyId(id)
    setSavedIds(next)
    toast.success(next.includes(id) ? `Saved "${name}"` : `Removed "${name}"`)
  }

  return (
    <div className="py-6 sm:py-10 space-y-7">
      {/* Architectural Editorial Banner */}
      <section className="relative rounded-[2rem] overflow-hidden border border-[var(--border)] bg-[#181715] text-white min-h-[220px] sm:min-h-[250px] flex items-end">
        <img
          src="/images/properties/victoria-island-penthouse.jpg"
          alt="Victoria Island Skyline Residence"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25" />
        <div className="relative w-full p-6 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Verified Portfolio · Nigeria
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight">
              Curated Nigerian Residences
            </h1>
            <p className="text-xs sm:text-sm text-white/80">
              Architectural homes across Lagos and Abuja, priced live in {currencyMeta.label}.
            </p>
          </div>
          <div className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold shrink-0">
            Showing {filtered.length} of {PROPERTY_CATALOG.length} properties
          </div>
        </div>
      </section>

      {/* District Corridor Pill Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {DISTRICT_CHIPS.map((chip) => {
          const active = districtChip === chip
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setDistrictChip(chip)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#181715] text-white border-[#181715] dark:bg-white dark:text-[#181715] dark:border-white'
                  : 'bg-[var(--surface)] text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
              }`}
            >
              {chip}
            </button>
          )
        })}
      </div>

      {/* Filter Dock */}
      <div className="surface-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            className="w-full h-11 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
            placeholder="Search district, name, or feature"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search properties"
          />
        </div>

        <select
          className="h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text)] border border-[var(--border)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          aria-label="Filter by purpose"
        >
          <option value="">All Purposes</option>
          <option value="Buy">Acquire</option>
          <option value="Rent">Lease / Rent</option>
        </select>

        <select
          className="h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text)] border border-[var(--border)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Filter by property type"
        >
          <option value="">All Architecture</option>
          <option value="Villa">Villa</option>
          <option value="Residence">Residence</option>
          <option value="Penthouse">Penthouse</option>
          <option value="Duplex">Duplex</option>
          <option value="House">House</option>
          <option value="Estate">Estate</option>
        </select>

        <select
          className="h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text)] border border-[var(--border)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          value={maxPriceNGN}
          onChange={(e) => setMaxPriceNGN(e.target.value ? Number(e.target.value) : '')}
          aria-label="Filter by max budget"
        >
          <option value="">Any Max Budget</option>
          <option value="170000000">Up to {formatPrice(170000000, { compact: true })}</option>
          <option value="220000000">Up to {formatPrice(220000000, { compact: true })}</option>
          <option value="300000000">Up to {formatPrice(300000000, { compact: true })}</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <div className="text-base font-semibold text-[var(--text)]">No matching residences</div>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setDistrictChip('All')
              setType('')
              setPurpose('')
              setMaxPriceNGN('')
            }}
            className="btn-outline text-sm"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          variants={prefersReducedMotion ? undefined : staggerContainer}
          initial={prefersReducedMotion ? false : 'hidden'}
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filtered.map((p) => {
            const isSaved = savedIds.includes(p.id)
            return (
              <motion.article
                key={p.id}
                variants={prefersReducedMotion ? undefined : fadeSlideUp}
                className="group surface-card overflow-hidden flex flex-col hover:shadow-xl transition-shadow"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={p.image}
                    alt={`${p.name} in ${p.location}`}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-semibold">
                      <Cpu size={12} className="text-emerald-400" />
                      {p.aiMatchScore}% Match
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/90 text-[#111315] text-[10px] font-bold uppercase tracking-wider">
                      {p.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleSave(e, p.id, p.name)}
                    aria-label={isSaved ? `Remove ${p.name}` : `Save ${p.name}`}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-white/90 text-[#111315] hover:bg-white'
                    }`}
                  >
                    <Bookmark size={15} className={isSaved ? 'fill-current' : ''} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      <span>{p.purpose} · {p.type}</span>
                      <span className="text-[var(--text-muted)]">{p.region}</span>
                    </div>
                    <Link
                      to={`/property/${p.id}`}
                      className="block font-bold text-lg text-[var(--text)] group-hover:text-[var(--accent)] transition-colors mt-1"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-1">
                      <MapPin size={12} className="text-[var(--accent)] shrink-0" />
                      {p.location}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-2.5 line-clamp-2 leading-relaxed">
                      {p.overview}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-lg font-extrabold tabular-nums text-[var(--text)]">
                        {formatPrice(p.purpose === 'Rent' && p.monthlyNGN ? p.monthlyNGN : p.priceNGN)}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <BedDouble size={12} /> {p.bedrooms}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Bath size={12} /> {p.bathrooms}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 size={11} /> {p.areaSqFt.toLocaleString()} sq ft
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/property/${p.id}`}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[var(--surface-muted)] hover:bg-[var(--accent)] text-[var(--text)] hover:text-white text-xs font-bold transition-colors shrink-0"
                    >
                      Inspect <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </motion.div>
      )}
    </div>
  )
}
