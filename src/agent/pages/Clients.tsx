import { useState } from 'react'
import { Search, Eye, Mail, Phone, MapPin, Calendar, X, MessageCircle } from 'lucide-react'
import { useCurrency } from '../../contexts/CurrencyContext'
import toast from 'react-hot-toast'

interface AgentClient {
  id: string
  name: string
  email: string
  phone: string
  location: string
  status: 'Hot' | 'Warm' | 'Cold'
  avatar: string
  joinDate: string
  savedProperties: number
  lastActivity: string
  interests: string[]
  budgetNGN: number
  notes: string
}

const mockClients: AgentClient[] = [
  {
    id: '1',
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    phone: '+234 809 234 5678',
    location: 'Ikoyi, Lagos',
    status: 'Hot',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    joinDate: '2026-11-15',
    savedProperties: 5,
    lastActivity: '2 hours ago',
    interests: ['Villa', 'Penthouse'],
    budgetNGN: 185000000,
    notes: 'Seeking oceanfront smart villa with private pool.',
  },
  {
    id: '2',
    name: 'Priya Das',
    email: 'priya.das@example.com',
    phone: '+234 802 946 0821',
    location: 'Lekki Phase 1, Lagos',
    status: 'Warm',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    joinDate: '2026-11-20',
    savedProperties: 3,
    lastActivity: '1 day ago',
    interests: ['Residence', 'Courtyard Home'],
    budgetNGN: 120000000,
    notes: 'Relocating family looking for quiet suburban neighborhood.',
  },
  {
    id: '3',
    name: 'Michael Brown',
    email: 'mike.brown@example.com',
    phone: '+234 803 456 7890',
    location: 'Maitama, Abuja',
    status: 'Cold',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    joinDate: '2026-11-10',
    savedProperties: 2,
    lastActivity: '5 days ago',
    interests: ['Estate', 'Commercial'],
    budgetNGN: 260000000,
    notes: 'Portfolio investor evaluating coastal yield opportunities.',
  },
]

export default function AgentClients() {
  const { formatPrice } = useCurrency()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedClient, setSelectedClient] = useState<AgentClient | null>(null)

  const filteredClients = mockClients.filter((c) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch = c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Client Relationships
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Monitor active leads, budgets, and property shortlists.
          </p>
        </div>
        <div className="text-xs font-semibold text-[var(--text-muted)]">
          Showing {filteredClients.length} of {mockClients.length} clients
        </div>
      </div>

      {/* Controls */}
      <div className="surface-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
        >
          <option value="All">All Temperatures</option>
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredClients.map((client) => (
          <div key={client.id} className="surface-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={client.avatar}
                  alt={client.name}
                  className="w-12 h-12 rounded-full object-cover border border-[var(--border)] shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-bold text-[var(--text)] truncate">{client.name}</h3>
                  <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 truncate">
                    <MapPin size={12} /> {client.location}
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                {client.status}
              </span>
            </div>

            <div className="space-y-1 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-2 truncate"><Mail size={13} /> {client.email}</div>
              <div className="flex items-center gap-2"><Phone size={13} /> {client.phone}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-[var(--surface-muted)]">
                <div className="text-base font-extrabold text-[var(--text)]">{client.savedProperties}</div>
                <div className="text-[11px] text-[var(--text-muted)]">Saved</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[var(--surface-muted)]">
                <div className="text-base font-extrabold text-[var(--ai-accent)] tabular-nums">
                  {formatPrice(client.budgetNGN, { compact: true })}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">Target Budget</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedClient(client)}
                className="btn-outline flex-1 text-xs py-2 min-h-[38px]"
              >
                <Eye size={14} /> Profile
              </button>
              <button
                type="button"
                onClick={() => toast.success(`Message thread opened with ${client.name}`)}
                className="btn-primary px-3 py-2 min-h-[38px]"
                aria-label={`Message ${client.name}`}
              >
                <MessageCircle size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedClient && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedClient(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl dropdown-card p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={selectedClient.avatar} alt={selectedClient.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <h2 className="text-lg font-bold text-[var(--text)]">{selectedClient.name}</h2>
                  <span className="text-xs text-[var(--accent)] font-semibold">{selectedClient.status} Lead</span>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedClient(null)} className="p-1.5 cursor-pointer" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[var(--text-secondary)] p-4 rounded-xl bg-[var(--surface-muted)]">
              <div className="flex items-center gap-2"><Mail size={13} /> {selectedClient.email}</div>
              <div className="flex items-center gap-2"><Phone size={13} /> {selectedClient.phone}</div>
              <div className="flex items-center gap-2"><Calendar size={13} /> Joined {selectedClient.joinDate}</div>
              <div>Budget: <strong className="text-[var(--text)]">{formatPrice(selectedClient.budgetNGN)}</strong></div>
              <div>Notes: {selectedClient.notes}</div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  toast.success(`Meeting invite sent to ${selectedClient.name}`)
                  setSelectedClient(null)
                }}
                className="btn-primary flex-1 text-xs py-2.5"
              >
                Schedule Meeting
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.success(`Email draft opened for ${selectedClient.email}`)
                  setSelectedClient(null)
                }}
                className="btn-outline flex-1 text-xs py-2.5"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
