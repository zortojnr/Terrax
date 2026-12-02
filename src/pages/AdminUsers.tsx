import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  UserPlus,
  Search,
  Filter,
  Edit,
  Trash2,
  Shield,
  Users as UsersIcon,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'

type UserRole = 'admin' | 'agent' | 'client'
type UserStatus = 'active' | 'inactive'

type AdminUser = {
  id: string
  fullName: string
  email: string
  phone?: string
  role: UserRole
  status: UserStatus
  lastLogin?: string
}

const initialUsers: AdminUser[] = [
  {
    id: '1',
    fullName: 'Alice Johnson',
    email: 'adaeze@terrax.ng',
    phone: '+234 803 900 0001',
    role: 'admin',
    status: 'active',
    lastLogin: '2026-11-25 09:14',
  },
  {
    id: '2',
    fullName: 'Marcus Sterling',
    email: 'marcus@terrax.ng',
    phone: '+234 805 900 0002',
    role: 'agent',
    status: 'active',
    lastLogin: '2026-11-26 12:40',
  },
  {
    id: '3',
    fullName: 'Sandra Lee',
    email: 'sandra@example.com',
    phone: '+234 800 900 0003',
    role: 'client',
    status: 'inactive',
    lastLogin: '2026-11-20 17:21',
  },
  {
    id: '4',
    fullName: 'Admin Director',
    email: 'admin@demo.com',
    role: 'admin',
    status: 'active',
    lastLogin: '2026-12-01 08:02',
  },
  {
    id: '5',
    fullName: 'Elena Vance',
    email: 'agent@demo.com',
    role: 'agent',
    status: 'active',
    lastLogin: '2026-12-01 07:30',
  },
  {
    id: '6',
    fullName: 'Jordan Taylor',
    email: 'client@demo.com',
    role: 'client',
    status: 'active',
    lastLogin: '2026-11-30 15:44',
  },
]

const roleBadgeClasses: Record<UserRole, string> = {
  admin: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30',
  agent: 'bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] border border-[var(--ai-accent)]/30',
  client: 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border border-[var(--border)]',
}

const statusBadgeClasses: Record<UserStatus, string> = {
  active: 'bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] border border-[var(--ai-accent)]/30',
  inactive: 'bg-red-500/10 text-red-500 border border-red-500/30',
}

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | UserRole | 'active' | 'inactive'>('all')
  const [confirmDelete, setConfirmDelete] = useState<AdminUser | null>(null)
  const [page, setPage] = useState(1)
  const pageSize = 10

  const filtered = useMemo(() => {
    let list = [...users]
    if (filter !== 'all') {
      if (filter === 'active' || filter === 'inactive') list = list.filter((u) => u.status === filter)
      else list = list.filter((u) => u.role === filter)
    }
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
      )
    }
    return list
  }, [users, query, filter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const counts = useMemo(
    () => ({
      total: users.length,
      admins: users.filter((u) => u.role === 'admin').length,
      agents: users.filter((u) => u.role === 'agent').length,
      active: users.filter((u) => u.status === 'active').length,
    }),
    [users]
  )

  const toggleStatus = (user: AdminUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
      )
    )
    toast.success(`Status updated for ${user.fullName}.`)
  }

  const requestDelete = (user: AdminUser) => {
    if (user.email === 'admin@demo.com') {
      toast.error('Primary demo admin account cannot be deleted.')
      return
    }
    setConfirmDelete(user)
  }

  const confirmDeleteUser = () => {
    if (!confirmDelete) return
    setUsers((prev) => prev.filter((u) => u.id !== confirmDelete.id))
    toast.success(`Deleted ${confirmDelete.fullName}.`)
    setConfirmDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            User Management
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Manage platform accounts across Admins, Advisors, and Clients.
          </p>
        </div>
        <Link to="/admin/users/new" className="btn-primary text-xs px-5 py-2.5 self-start sm:self-auto">
          <UserPlus size={16} />
          New User
        </Link>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Total Users', value: counts.total, icon: <UsersIcon size={18} /> },
          { title: 'Active Accounts', value: counts.active, icon: <CheckCircle size={18} /> },
          { title: 'Admins', value: counts.admins, icon: <Shield size={18} /> },
          { title: 'Advisors', value: counts.agents, icon: <UsersIcon size={18} /> },
        ].map((c) => (
          <div key={c.title} className="surface-card p-5 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              {c.icon}
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">{c.title}</div>
              <div className="text-xl font-extrabold tabular-nums text-[var(--text)]">{c.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search by name, email, or role..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          />
        </div>
        <div className="relative">
          <Filter size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value as 'all' | UserRole | 'active' | 'inactive')
              setPage(1)
            }}
            aria-label="Filter users"
            className="h-11 pl-9 pr-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          >
            <option value="all">All Accounts</option>
            <option value="admin">Admin</option>
            <option value="agent">Agent</option>
            <option value="client">Client</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="surface-card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border)] bg-[var(--surface-muted)]">
              <th className="p-4">User</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Last Login</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((u) => (
              <tr key={u.id} className="border-t border-[var(--border)] hover:bg-[var(--overlay-hover)]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0">
                      {u.fullName.charAt(0)}
                    </div>
                    <span className="font-semibold text-[var(--text)] whitespace-nowrap">{u.fullName}</span>
                  </div>
                </td>
                <td className="p-4 text-[var(--text-muted)] whitespace-nowrap">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${roleBadgeClasses[u.role]}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 capitalize ${statusBadgeClasses[u.status]}`}>
                    {u.status === 'active' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    {u.status}
                  </span>
                </td>
                <td className="p-4 text-[var(--text-muted)] whitespace-nowrap">{u.lastLogin || '—'}</td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      to={`/admin/users/edit/${u.id}`}
                      aria-label={`Edit ${u.fullName}`}
                      className="p-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-80"
                    >
                      <Edit size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleStatus(u)}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-xs font-semibold text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      {u.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDelete(u)}
                      aria-label={`Delete ${u.fullName}`}
                      className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td className="p-8 text-center text-[var(--text-muted)]" colSpan={6}>
                  No users match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end gap-2 text-xs">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="btn-outline px-3 py-1.5 min-h-[36px]"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <span className="text-[var(--text-muted)] font-medium px-2">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="btn-outline px-3 py-1.5 min-h-[36px]"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl dropdown-card p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-[var(--text)]">Confirm User Deletion</h3>
              <p className="text-sm text-[var(--text-muted)]">
                Delete <strong>{confirmDelete.fullName}</strong> ({confirmDelete.email})? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmDelete(null)} className="btn-outline text-xs px-4 py-2 min-h-[38px]">
                  Cancel
                </button>
                <button type="button" onClick={confirmDeleteUser} className="btn-danger text-xs px-4 py-2 cursor-pointer">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
