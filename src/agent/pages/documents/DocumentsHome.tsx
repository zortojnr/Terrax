import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FileText,
  Search,
  Filter,
  Plus,
  Library,
  Eye,
  Edit,
  Share,
  Download,
  Calendar,
  User,
  Clock,
  CheckCircle,
  Send,
  Archive,
} from 'lucide-react'
import { mockDocuments, documentTypeLabels, documentStatusLabels } from './mockData'
import type { Document, DocumentFilter, DocumentType, DocumentStatus } from './types'
import toast from 'react-hot-toast'

export default function DocumentsHome() {
  const [documents] = useState<Document[]>(mockDocuments)
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<DocumentFilter>({})
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'status'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const filteredDocuments = useMemo(() => {
    const filtered = documents.filter((doc) => {
      const q = searchTerm.toLowerCase()
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.clientName?.toLowerCase().includes(q) ||
        doc.propertyAddress?.toLowerCase().includes(q) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(q))

      const matchesType = !filters.type || doc.type === filters.type
      const matchesStatus = !filters.status || doc.status === filters.status
      return matchesSearch && matchesType && matchesStatus
    })

    filtered.sort((a, b) => {
      let comparison = 0
      if (sortBy === 'name') comparison = a.name.localeCompare(b.name)
      else if (sortBy === 'status') comparison = a.status.localeCompare(b.status)
      else comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [documents, searchTerm, filters, sortBy, sortOrder])

  const getStatusIcon = (status: DocumentStatus) => {
    switch (status) {
      case 'draft':
        return <Edit size={14} />
      case 'generated':
        return <FileText size={14} />
      case 'sent':
        return <Send size={14} />
      case 'signed':
        return <CheckCircle size={14} />
      case 'archived':
        return <Archive size={14} />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Smart Documents
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            AI contract drafting, templates, version diffing, PDF export, and e-signatures.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/agent/documents/new" className="btn-primary text-xs px-5 py-2.5">
            <Plus size={15} /> New Document
          </Link>
          <Link to="/agent/documents/library" className="btn-outline text-xs px-5 py-2.5">
            <Library size={15} /> Template Library
          </Link>
        </div>
      </div>

      {/* Controls */}
      <div className="surface-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search documents by title, client, or tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="btn-outline text-xs px-4 min-h-[40px]"
          >
            <Filter size={15} /> Filters
          </button>

          <div className="inline-flex self-end md:self-auto rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${
                viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-full font-semibold cursor-pointer ${
                viewMode === 'list' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'
              }`}
            >
              List
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="pt-3 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={filters.type || ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  type: (e.target.value as DocumentType) || undefined,
                }))
              }
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)]"
            >
              <option value="">All Types</option>
              {Object.entries(documentTypeLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={filters.status || ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: (e.target.value as DocumentStatus) || undefined,
                }))
              }
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)]"
            >
              <option value="">All Statuses</option>
              {Object.entries(documentStatusLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'status')}
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)]"
            >
              <option value="date">Sort: Date Modified</option>
              <option value="name">Sort: Name</option>
              <option value="status">Sort: Status</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="h-10 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text)]"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        )}
      </div>

      {/* Results */}
      {filteredDocuments.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-3">
          <FileText size={40} className="mx-auto text-[var(--text-muted)]" />
          <div className="font-bold text-[var(--text)]">No matching documents</div>
          <Link to="/agent/documents/new" className="btn-primary text-xs px-5">
            Create New Document
          </Link>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
              : 'space-y-3'
          }
        >
          {filteredDocuments.map((doc) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`surface-card p-5 ${
                viewMode === 'list' ? 'flex flex-col sm:flex-row sm:items-center justify-between gap-4' : 'space-y-4'
              }`}
            >
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                    <FileText size={16} />
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]">
                    {getStatusIcon(doc.status)}
                    {documentStatusLabels[doc.status]}
                  </span>
                </div>
                <h3 className="font-bold text-[var(--text)] truncate">{doc.name}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} /> {new Date(doc.updatedAt).toLocaleDateString()}
                  </span>
                  {doc.clientName && (
                    <span className="inline-flex items-center gap-1">
                      <User size={12} /> {doc.clientName}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {doc.metadata.readingTime} min read
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                <Link
                  to={`/agent/documents/${doc.id}`}
                  className="btn-outline text-xs px-3 py-1.5 min-h-[36px]"
                >
                  <Eye size={14} /> Open
                </Link>
                <button
                  type="button"
                  onClick={() => toast.success(`Share link copied for "${doc.name}"`)}
                  className="p-2 rounded-lg bg-[var(--surface-muted)] text-[var(--text)] hover:text-[var(--accent)] cursor-pointer"
                  aria-label={`Share ${doc.name}`}
                >
                  <Share size={14} />
                </button>
                <Link
                  to={`/agent/documents/${doc.id}`}
                  className="p-2 rounded-lg bg-[var(--surface-muted)] text-[var(--text)] hover:text-[var(--accent)]"
                  aria-label={`Download ${doc.name}`}
                >
                  <Download size={14} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
