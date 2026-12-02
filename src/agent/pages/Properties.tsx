import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Grid3X3, List, Eye, Edit, Trash2, MapPin, X, Wand2, AlertTriangle } from 'lucide-react'
import { PROPERTY_CATALOG } from '../../data/properties'
import { useCurrency } from '../../contexts/CurrencyContext'
import toast from 'react-hot-toast'

interface AgentProperty {
  id: string
  name: string
  type: string
  priceNGN: number
  location: string
  status: 'Available' | 'Under Offer' | 'Sold'
  image: string
  bedrooms: number
  bathrooms: number
  area: string
  description: string
}

const initialListings: AgentProperty[] = PROPERTY_CATALOG.map((p) => ({
  id: p.id,
  name: p.name,
  type: p.type,
  priceNGN: p.priceNGN,
  location: `${p.location}, ${p.region}`,
  status: p.status,
  image: p.image,
  bedrooms: p.bedrooms,
  bathrooms: p.bathrooms,
  area: `${p.areaSqFt.toLocaleString()} sq ft`,
  description: p.overview,
}))

export default function AgentProperties() {
  const { formatPrice, currencyMeta } = useCurrency()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [properties, setProperties] = useState<AgentProperty[]>(initialListings)
  const [showModal, setShowModal] = useState<'add' | 'edit' | 'view' | 'delete' | null>(null)
  const [selectedProperty, setSelectedProperty] = useState<AgentProperty | null>(null)
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)

  const [form, setForm] = useState({
    name: '',
    type: 'Villa',
    priceNGN: '',
    location: '',
    description: '',
    bedrooms: '3',
    bathrooms: '2',
    area: '2,400 sq ft',
    status: 'Available' as AgentProperty['status'],
  })

  const filteredProperties = properties.filter((p) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch = p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter
    const matchesType = typeFilter === 'All' || p.type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const openAdd = () => {
    setSelectedProperty(null)
    setForm({
      name: '',
      type: 'Villa',
      priceNGN: '120000000',
      location: '',
      description: '',
      bedrooms: '3',
      bathrooms: '2',
      area: '2,400 sq ft',
      status: 'Available',
    })
    setShowModal('add')
  }

  const openEdit = (p: AgentProperty) => {
    setSelectedProperty(p)
    setForm({
      name: p.name,
      type: p.type,
      priceNGN: String(p.priceNGN),
      location: p.location,
      description: p.description,
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      area: p.area,
      status: p.status,
    })
    setShowModal('edit')
  }

  const generateAIDescription = async () => {
    setIsGeneratingAI(true)
    await new Promise((r) => setTimeout(r, 700))
    setForm((prev) => ({
      ...prev,
      description: `Discover ${prev.name || 'this modern residence'} in ${prev.location || 'a prime district'}, featuring ${prev.bedrooms} bedrooms and ${prev.bathrooms} bathrooms across ${prev.area} with smart climate and security automation.`,
    }))
    setIsGeneratingAI(false)
    toast.success('AI description drafted')
  }

  const saveForm = () => {
    if (!form.name.trim() || !form.location.trim()) {
      toast.error('Property name and location are required.')
      return
    }
    const priceNum = Number(form.priceNGN) || 85000000
    if (showModal === 'edit' && selectedProperty) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === selectedProperty.id
            ? {
                ...p,
                name: form.name.trim(),
                type: form.type,
                priceNGN: priceNum,
                location: form.location.trim(),
                status: form.status,
                bedrooms: Number(form.bedrooms) || 0,
                bathrooms: Number(form.bathrooms) || 0,
                area: form.area,
                description: form.description,
              }
            : p
        )
      )
      toast.success('Listing updated')
    } else {
      setProperties((prev) => [
        {
          id: `${Date.now()}`,
          name: form.name.trim(),
          type: form.type,
          priceNGN: priceNum,
          location: form.location.trim(),
          status: form.status,
          image: '/images/properties/lekki-smart-duplex.jpg',
          bedrooms: Number(form.bedrooms) || 0,
          bathrooms: Number(form.bathrooms) || 0,
          area: form.area,
          description: form.description || 'Modern AI-listed residence.',
        },
        ...prev,
      ])
      toast.success('Listing created')
    }
    setShowModal(null)
  }

  const confirmDelete = () => {
    if (!selectedProperty) return
    setProperties((prev) => prev.filter((p) => p.id !== selectedProperty.id))
    toast.success(`Removed "${selectedProperty.name}"`)
    setShowModal(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            My Properties
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage {properties.length} curated listings in {currencyMeta.label}.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary text-xs px-5 self-start sm:self-auto">
          <Plus size={16} /> Add Property
        </button>
      </div>

      {/* Responsive Controls */}
      <div className="surface-card p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="Under Offer">Under Offer</option>
            <option value="Sold">Sold</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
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

        <div className="inline-flex self-end lg:self-auto rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`p-2 rounded-full cursor-pointer ${viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
          >
            <Grid3X3 size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`p-2 rounded-full cursor-pointer ${viewMode === 'list' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {/* Listings */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
        {filteredProperties.map((property) => (
          <div
            key={property.id}
            className={`surface-card overflow-hidden ${viewMode === 'list' ? 'flex flex-col sm:flex-row sm:items-center gap-4 p-4' : ''}`}
          >
            <div className={viewMode === 'list' ? 'w-full sm:w-40 h-32 sm:h-24 rounded-xl overflow-hidden shrink-0' : 'aspect-[4/3] overflow-hidden'}>
              <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
            </div>

            <div className={viewMode === 'list' ? 'flex-1 min-w-0' : 'p-5 space-y-3'}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-[var(--text)] truncate">{property.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5 truncate">
                    <MapPin size={12} className="text-[var(--accent)] shrink-0" /> {property.location}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] shrink-0">
                  {property.status}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                <span>{property.bedrooms} bd</span>
                <span>{property.bathrooms} ba</span>
                <span>{property.area}</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                <div className="text-base font-extrabold tabular-nums text-[var(--text)]">
                  {formatPrice(property.priceNGN, { compact: true })}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProperty(property)
                      setShowModal('view')
                    }}
                    className="p-2 rounded-lg bg-[var(--surface-muted)] text-[var(--text)] hover:text-[var(--accent)] cursor-pointer"
                    aria-label={`View ${property.name}`}
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(property)}
                    className="p-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                    aria-label={`Edit ${property.name}`}
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProperty(property)
                      setShowModal('delete')
                    }}
                    className="p-2 rounded-lg bg-red-500/10 text-red-500 cursor-pointer"
                    aria-label={`Delete ${property.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {(showModal === 'add' || showModal === 'edit') && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setShowModal(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl dropdown-card p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text)]">
                  {showModal === 'edit' ? 'Edit Property' : 'Add Property'}
                </h2>
                <button type="button" onClick={() => setShowModal(null)} className="p-1.5 cursor-pointer" aria-label="Close">
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Property Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <input
                  placeholder="Location *"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <input
                  type="number"
                  placeholder="Base Price (NGN)"
                  value={form.priceNGN}
                  onChange={(e) => setForm({ ...form, priceNGN: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                >
                  <option value="Villa">Villa</option>
                  <option value="Residence">Residence</option>
                  <option value="Penthouse">Penthouse</option>
                  <option value="Duplex">Duplex</option>
                  <option value="House">House</option>
                  <option value="Estate">Estate</option>
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Description</span>
                  <button
                    type="button"
                    onClick={() => void generateAIDescription()}
                    disabled={isGeneratingAI}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ai-accent)] cursor-pointer"
                  >
                    <Wand2 size={13} /> {isGeneratingAI ? 'Drafting...' : 'AI Draft'}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] resize-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(null)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">Cancel</button>
                <button type="button" onClick={saveForm} className="btn-primary text-xs px-5 py-2 min-h-[38px]">Save Listing</button>
              </div>
            </motion.div>
          </div>
        )}

        {showModal === 'view' && selectedProperty && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setShowModal(null)}>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl dropdown-card overflow-hidden">
              <img src={selectedProperty.image} alt={selectedProperty.name} className="w-full h-52 object-cover" />
              <div className="p-6 space-y-3">
                <h2 className="text-lg font-bold text-[var(--text)]">{selectedProperty.name}</h2>
                <p className="text-xs text-[var(--text-muted)]">{selectedProperty.location}</p>
                <p className="text-sm text-[var(--text-secondary)]">{selectedProperty.description}</p>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-extrabold text-[var(--accent)]">{formatPrice(selectedProperty.priceNGN)}</span>
                  <button type="button" onClick={() => setShowModal(null)} className="btn-outline text-xs px-4 py-1.5 min-h-[36px]">Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showModal === 'delete' && selectedProperty && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setShowModal(null)}>
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl dropdown-card p-6 space-y-4">
              <div className="flex items-center gap-2 font-bold text-[var(--text)]">
                <AlertTriangle className="text-red-500" size={20} /> Delete Listing
              </div>
              <p className="text-sm text-[var(--text-muted)]">Remove "{selectedProperty.name}" permanently?</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(null)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">Cancel</button>
                <button type="button" onClick={confirmDelete} className="btn-danger text-xs px-4 py-2 cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
