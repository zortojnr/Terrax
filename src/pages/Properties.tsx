import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Home,
  Eye,
  ChevronLeft,
  ChevronRight,
  Building,
  AlertCircle,
  Wallet,
} from 'lucide-react'
import { useCurrency } from '../contexts/CurrencyContext'
import toast from 'react-hot-toast'

type PropertyStatus = 'Listed' | 'Draft' | 'Sold' | 'Under Contract' | 'Off Market'
type PropertyType = 'House' | 'Condo' | 'Apartment' | 'Townhouse' | 'Commercial' | 'Land'

type Property = {
  id: string
  name: string
  type: PropertyType
  location: string
  price: number
  status: PropertyStatus
  bedrooms?: number
  bathrooms?: number
  sqft?: number
  description?: string
  agent?: string
  dateAdded: string
}

const mockProperties: Property[] = [
  {
    id: '1',
    name: 'Banana Island Waterfront Villa',
    type: 'House',
    location: 'Ikoyi, Lagos',
    price: 245000000,
    status: 'Listed',
    bedrooms: 5,
    bathrooms: 5,
    sqft: 5200,
    description: 'Cantilevered concrete villa with infinity lagoon pool and brise-soleil screens.',
    agent: 'Elena Vance',
    dateAdded: '2026-11-18',
  },
  {
    id: '2',
    name: 'Eko Kuramo Sky Penthouse',
    type: 'Condo',
    location: 'Victoria Island, Lagos',
    price: 215000000,
    status: 'Under Contract',
    bedrooms: 4,
    bathrooms: 4,
    sqft: 4100,
    description: 'Sculpted concrete and low-E glass residence with biophilic sky terraces.',
    agent: 'Amara Okafor',
    dateAdded: '2026-11-25',
  },
  {
    id: '3',
    name: 'Admiralty Modern Smart Duplex',
    type: 'Apartment',
    location: 'Lekki Phase 1, Lagos',
    price: 165000000,
    status: 'Draft',
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3850,
    description: 'Minimalist two-story detached duplex with elevated granite podium.',
    agent: 'Marcus Sterling',
    dateAdded: '2026-11-27',
  },
]

const ITEMS_PER_PAGE = 10

export default function Properties() {
  const { formatPrice, currencyMeta } = useCurrency()
  const [properties, setProperties] = useState<Property[]>(mockProperties)
  const [showModal, setShowModal] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | 'All'>('All')
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'All'>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)

  const [form, setForm] = useState<Omit<Property, 'id' | 'dateAdded'>>({
    name: '',
    type: 'House',
    location: '',
    price: 0,
    status: 'Draft',
    bedrooms: 0,
    bathrooms: 0,
    sqft: 0,
    description: '',
    agent: '',
  })

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        property.name.toLowerCase().includes(q) ||
        property.location.toLowerCase().includes(q) ||
        property.agent?.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || property.status === statusFilter
      const matchesType = typeFilter === 'All' || property.type === typeFilter
      return matchesSearch && matchesStatus && matchesType
    })
  }, [properties, searchQuery, statusFilter, typeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE))
  const paginatedProperties = filteredProperties.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const stats = useMemo(() => {
    const total = properties.length
    const listed = properties.filter((p) => p.status === 'Listed').length
    const sold = properties.filter((p) => p.status === 'Sold').length
    const totalValue = properties.reduce((sum, p) => sum + p.price, 0)
    return { total, listed, sold, totalValue }
  }, [properties])

  const resetForm = () => {
    setForm({
      name: '',
      type: 'House',
      location: '',
      price: 0,
      status: 'Draft',
      bedrooms: 0,
      bathrooms: 0,
      sqft: 0,
      description: '',
      agent: '',
    })
    setEditingProperty(null)
  }

  const openCreate = () => {
    resetForm()
    setShowModal(true)
  }

  const openEdit = (property: Property) => {
    setForm({
      name: property.name,
      type: property.type,
      location: property.location,
      price: property.price,
      status: property.status,
      bedrooms: property.bedrooms || 0,
      bathrooms: property.bathrooms || 0,
      sqft: property.sqft || 0,
      description: property.description || '',
      agent: property.agent || '',
    })
    setEditingProperty(property)
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name.trim() || !form.location.trim() || !form.price) {
      toast.error('Please fill in property name, location, and price.')
      return
    }

    if (editingProperty) {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === editingProperty.id
            ? { ...form, id: editingProperty.id, dateAdded: editingProperty.dateAdded }
            : p
        )
      )
      toast.success('Property updated successfully')
    } else {
      const newProperty: Property = {
        ...form,
        id: Date.now().toString(),
        dateAdded: new Date().toISOString().split('T')[0],
      }
      setProperties((prev) => [newProperty, ...prev])
      toast.success('Property created successfully')
    }

    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id))
    setConfirmDelete(null)
    toast.success('Property deleted')
  }

  const getStatusColor = (status: PropertyStatus) => {
    switch (status) {
      case 'Listed':
        return 'bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]'
      case 'Draft':
        return 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
      case 'Sold':
        return 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
      case 'Under Contract':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
      case 'Off Market':
        return 'bg-red-500/15 text-red-500'
    }
  }

  const adPreview = useMemo(() => {
    const p = selectedProperty
    if (!p) return 'Select any property row to preview AI-generated marketing copy.'
    return `Discover ${p.type.toLowerCase()} living at ${p.name} in ${p.location}. ${p.bedrooms ? `${p.bedrooms} bd · ${p.bathrooms} ba · ` : ''}${p.sqft ? `${p.sqft.toLocaleString()} sq ft. ` : ''}Listed at ${formatPrice(p.price)}. ${p.description || ''}`
  }, [selectedProperty, formatPrice])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Property Portfolio
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage listings across all regions in {currencyMeta.label}.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary text-xs px-5 self-start sm:self-auto">
          <Plus size={16} /> Add Property
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Properties', value: stats.total, icon: <Building size={18} /> },
          { label: 'Listed', value: stats.listed, icon: <Eye size={18} /> },
          { label: 'Sold', value: stats.sold, icon: <Home size={18} /> },
          {
            label: `Portfolio Value (${currencyMeta.code})`,
            value: formatPrice(stats.totalValue, { compact: true }),
            icon: <Wallet size={18} />,
          },
        ].map((c) => (
          <div key={c.label} className="surface-card p-5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              {c.icon}
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[var(--text-muted)] truncate">{c.label}</div>
              <div className="text-xl font-extrabold tabular-nums text-[var(--text)]">{c.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 surface-card p-5 sm:p-6 space-y-5">
          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                placeholder="Search properties..."
                className="w-full h-10 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                aria-label="Search properties"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as PropertyStatus | 'All')
                setCurrentPage(1)
              }}
              aria-label="Filter by status"
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            >
              <option value="All">All Status</option>
              <option value="Listed">Listed</option>
              <option value="Draft">Draft</option>
              <option value="Sold">Sold</option>
              <option value="Under Contract">Under Contract</option>
              <option value="Off Market">Off Market</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as PropertyType | 'All')
                setCurrentPage(1)
              }}
              aria-label="Filter by type"
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            >
              <option value="All">All Types</option>
              <option value="House">House</option>
              <option value="Condo">Condo</option>
              <option value="Apartment">Apartment</option>
              <option value="Townhouse">Townhouse</option>
              <option value="Commercial">Commercial</option>
              <option value="Land">Land</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
                  <th className="p-3">Property</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Location</th>
                  <th className="p-3 text-right">Price</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProperties.map((property) => (
                  <tr
                    key={property.id}
                    onClick={() => setSelectedProperty(property)}
                    className="border-t border-[var(--border)] hover:bg-[var(--overlay-hover)] cursor-pointer"
                  >
                    <td className="p-3">
                      <div className="font-semibold text-[var(--text)] whitespace-nowrap">{property.name}</div>
                      {property.bedrooms !== undefined && property.bathrooms !== undefined && (
                        <div className="text-xs text-[var(--text-muted)]">
                          {property.bedrooms} bd · {property.bathrooms} ba
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-[var(--text-muted)]">{property.type}</td>
                    <td className="p-3 text-[var(--text-muted)] whitespace-nowrap">{property.location}</td>
                    <td className="p-3 text-right font-bold tabular-nums text-[var(--text)] whitespace-nowrap">
                      {formatPrice(property.price, { compact: true })}
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(property.status)}`}>
                        {property.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            openEdit(property)
                          }}
                          className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                          aria-label={`Edit ${property.name}`}
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setConfirmDelete(property.id)
                          }}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-500 cursor-pointer"
                          aria-label={`Delete ${property.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--text-muted)]">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="btn-outline px-3 py-1 min-h-[32px]"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="btn-outline px-3 py-1 min-h-[32px]"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* AI Preview Panel */}
        <div className="surface-card p-6 space-y-4 self-start">
          <div className="flex items-center gap-2 font-bold text-[var(--text)]">
            <Eye size={17} className="text-[var(--ai-accent)]" />
            <span>AI Marketing Copy Preview</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text-secondary)] leading-relaxed">
            {adPreview}
          </div>
          {selectedProperty && (
            <div className="text-xs text-[var(--text-muted)] space-y-1 pt-2 border-t border-[var(--border)]">
              <div>Advisor: <strong className="text-[var(--text)]">{selectedProperty.agent || 'Unassigned'}</strong></div>
              <div>Added: <strong className="text-[var(--text)]">{selectedProperty.dateAdded}</strong></div>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl dropdown-card p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--text)]">
                  {editingProperty ? 'Edit Property' : 'Add New Property'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-1.5 rounded-full hover:bg-[var(--overlay-hover)] cursor-pointer"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Property Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as PropertyType })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  >
                    <option value="House">House</option>
                    <option value="Condo">Condo</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Townhouse">Townhouse</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Land">Land</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Location *</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Base Price (NGN) *</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as PropertyStatus })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Listed">Listed</option>
                    <option value="Under Contract">Under Contract</option>
                    <option value="Sold">Sold</option>
                    <option value="Off Market">Off Market</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Advisor</label>
                  <input
                    type="text"
                    value={form.agent}
                    onChange={(e) => setForm({ ...form, agent: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} className="btn-primary text-xs px-5 py-2 min-h-[38px]">
                  {editingProperty ? 'Update Property' : 'Create Property'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-md rounded-2xl dropdown-card p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <AlertCircle className="text-red-500" size={22} />
                <h3 className="text-lg font-bold text-[var(--text)]">Delete Property</h3>
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                Are you sure you want to remove this listing from the portfolio?
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmDelete(null)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Cancel
                </button>
                <button type="button" onClick={() => handleDelete(confirmDelete)} className="btn-danger text-xs px-4 py-2 cursor-pointer">
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
