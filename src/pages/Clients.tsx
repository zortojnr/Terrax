import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Edit, Trash2, Users, Mail, Phone, MapPin, TrendingUp, AlertCircle, User } from 'lucide-react'
import { useCurrency } from '../contexts/CurrencyContext'
import toast from 'react-hot-toast'

type ClientStatus = 'Active' | 'Inactive' | 'Lead' | 'Prospect'
type InterestLevel = 'High' | 'Medium' | 'Low'

type Client = {
  id: string
  name: string
  email: string
  phone: string
  location: string
  status: ClientStatus
  interest: InterestLevel
  engagement: number
  dateAdded: string
  lastContact: string
  propertyInterests: string[]
  notes?: string
  budget?: number
  agent?: string
}

const mockClients: Client[] = [
  {
    id: '1',
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    phone: '+234 809 123 4567',
    location: 'Ikoyi, Lagos',
    status: 'Active',
    interest: 'High',
    engagement: 92,
    dateAdded: '2026-11-15',
    lastContact: '2026-11-28',
    propertyInterests: ['Luxury Villas', 'Penthouses'],
    notes: 'Seeking oceanfront residences with smart home automation.',
    budget: 185000000,
    agent: 'Elena Vance',
  },
  {
    id: '2',
    name: 'Priya Das',
    email: 'priya.das@example.com',
    phone: '+234 802 946 0821',
    location: 'Maitama, Abuja',
    status: 'Lead',
    interest: 'Medium',
    engagement: 68,
    dateAdded: '2026-11-19',
    lastContact: '2026-11-27',
    propertyInterests: ['Family Residences', 'Courtyard Homes'],
    notes: 'Relocating family looking for quiet suburban district.',
    budget: 120000000,
    agent: 'Marcus Sterling',
  },
  {
    id: '3',
    name: 'Chen Wei',
    email: 'chen.wei@example.com',
    phone: '+234 803 555 0199',
    location: 'Victoria Island, Lagos',
    status: 'Prospect',
    interest: 'High',
    engagement: 81,
    dateAdded: '2026-11-22',
    lastContact: '2026-11-29',
    propertyInterests: ['Waterfront Estates', 'Commercial'],
    notes: 'Portfolio investor evaluating multi-unit yield assets.',
    budget: 240000000,
    agent: 'Amara Okafor',
  },
]

export default function Clients() {
  const { formatPrice } = useCurrency()
  const [clients, setClients] = useState<Client[]>(mockClients)
  const [showModal, setShowModal] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'All'>('All')
  const [interestFilter, setInterestFilter] = useState<InterestLevel | 'All'>('All')
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')

  const [form, setForm] = useState<Omit<Client, 'id' | 'dateAdded'>>({
    name: '',
    email: '',
    phone: '',
    location: '',
    status: 'Lead',
    interest: 'Medium',
    engagement: 50,
    lastContact: '',
    propertyInterests: [],
    notes: '',
    budget: 0,
    agent: '',
  })

  const filteredClients = useMemo(() => {
    const q = searchQuery.toLowerCase()
    return clients.filter((client) => {
      const matchesSearch =
        client.name.toLowerCase().includes(q) ||
        client.email.toLowerCase().includes(q) ||
        client.location.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || client.status === statusFilter
      const matchesInterest = interestFilter === 'All' || client.interest === interestFilter
      return matchesSearch && matchesStatus && matchesInterest
    })
  }, [clients, searchQuery, statusFilter, interestFilter])

  const stats = useMemo(() => {
    const total = clients.length
    const active = clients.filter((c) => c.status === 'Active').length
    const leads = clients.filter((c) => c.status === 'Lead').length
    const avgEngagement = total
      ? Math.round(clients.reduce((sum, c) => sum + c.engagement, 0) / total)
      : 0
    return { total, active, leads, avgEngagement }
  }, [clients])

  const openCreate = () => {
    setEditingClient(null)
    setForm({
      name: '',
      email: '',
      phone: '',
      location: '',
      status: 'Lead',
      interest: 'Medium',
      engagement: 50,
      lastContact: '',
      propertyInterests: [],
      notes: '',
      budget: 0,
      agent: '',
    })
    setShowModal(true)
  }

  const openEdit = (client: Client) => {
    setForm({ ...client })
    setEditingClient(client)
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      toast.error('Name, email, and phone are required.')
      return
    }
    if (editingClient) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === editingClient.id ? { ...form, id: editingClient.id, dateAdded: editingClient.dateAdded } : c
        )
      )
      toast.success('Client updated')
    } else {
      setClients((prev) => [
        { ...form, id: Date.now().toString(), dateAdded: new Date().toISOString().split('T')[0] },
        ...prev,
      ])
      toast.success('Client added')
    }
    setShowModal(false)
  }

  const handleDelete = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id))
    setConfirmDelete(null)
    toast.success('Client deleted')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Client Directory
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Track buyer engagement, budgets, and assigned advisors.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${viewMode === 'table' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
            >
              Table
            </button>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary text-xs px-5">
            <Plus size={16} /> Add Client
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Clients', val: stats.total, icon: <Users size={18} /> },
          { label: 'Active Clients', val: stats.active, icon: <TrendingUp size={18} /> },
          { label: 'New Leads', val: stats.leads, icon: <User size={18} /> },
          { label: 'Avg Engagement', val: `${stats.avgEngagement}%`, icon: <TrendingUp size={18} /> },
        ].map((k) => (
          <div key={k.label} className="surface-card p-5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              {k.icon}
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">{k.label}</div>
              <div className="text-xl font-extrabold tabular-nums text-[var(--text)]">{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="surface-card p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clients..."
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ClientStatus | 'All')}
          className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Lead">Lead</option>
          <option value="Prospect">Prospect</option>
          <option value="Inactive">Inactive</option>
        </select>
        <select
          value={interestFilter}
          onChange={(e) => setInterestFilter(e.target.value as InterestLevel | 'All')}
          className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
        >
          <option value="All">All Interest</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              onClick={() => setSelectedClient(client)}
              className="surface-card p-5 space-y-3 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-[var(--text)] truncate">{client.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5 truncate">
                    <Mail size={12} /> {client.email}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                    <MapPin size={12} /> {client.location}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      openEdit(client)
                    }}
                    className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                    aria-label={`Edit ${client.name}`}
                  >
                    <Edit size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setConfirmDelete(client.id)
                    }}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 cursor-pointer"
                    aria-label={`Delete ${client.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-muted)]">Engagement</span>
                  <span className="font-bold text-[var(--text)]">{client.engagement}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--ai-accent)]" style={{ width: `${client.engagement}%` }} />
                </div>
              </div>

              {client.budget ? (
                <div className="text-xs text-[var(--text-muted)]">
                  Budget: <strong className="text-[var(--text)] tabular-nums">{formatPrice(client.budget, { compact: true })}</strong>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
                <th className="p-4">Client</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Location</th>
                <th className="p-4">Status</th>
                <th className="p-4">Budget</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((c) => (
                <tr key={c.id} className="border-t border-[var(--border)] hover:bg-[var(--overlay-hover)]">
                  <td className="p-4 font-semibold text-[var(--text)]">{c.name}</td>
                  <td className="p-4 text-xs text-[var(--text-muted)]">
                    <div>{c.email}</div>
                    <div>{c.phone}</div>
                  </td>
                  <td className="p-4 text-[var(--text-muted)]">{c.location}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)]">
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 font-semibold tabular-nums">
                    {c.budget ? formatPrice(c.budget, { compact: true }) : '—'}
                  </td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => openEdit(c)} className="p-1.5 text-[var(--accent)] cursor-pointer">
                      <Edit size={14} />
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(c.id)} className="p-1.5 text-red-500 cursor-pointer">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedClient && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50" onClick={() => setSelectedClient(null)}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl dropdown-card p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[var(--text)]">{selectedClient.name}</h2>
              <div className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                <div className="flex items-center gap-2"><Mail size={14} /> {selectedClient.email}</div>
                <div className="flex items-center gap-2"><Phone size={14} /> {selectedClient.phone}</div>
                <div className="flex items-center gap-2"><MapPin size={14} /> {selectedClient.location}</div>
              </div>
              {selectedClient.notes && (
                <p className="text-xs text-[var(--text-muted)] p-3 rounded-xl bg-[var(--surface-muted)]">{selectedClient.notes}</p>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedClient(null)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedClient
                    setSelectedClient(null)
                    openEdit(target)
                  }}
                  className="btn-primary text-xs px-4 py-2 min-h-[38px]"
                >
                  Edit Client
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 14, opacity: 0 }}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl dropdown-card p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-[var(--text)]">
                {editingClient ? 'Edit Client' : 'Add Client'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <input
                  placeholder="Email *"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <input
                  placeholder="Phone *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
                <input
                  placeholder="Location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Cancel
                </button>
                <button type="button" onClick={handleSave} className="btn-primary text-xs px-5 py-2 min-h-[38px]">
                  Save Client
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl dropdown-card p-6 space-y-4"
            >
              <div className="flex items-center gap-2 font-bold text-[var(--text)]">
                <AlertCircle className="text-red-500" size={20} /> Delete Client
              </div>
              <p className="text-sm text-[var(--text-muted)]">Remove this client record permanently?</p>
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
