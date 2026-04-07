import React, { useState, useEffect } from 'react'
import { FileText, Trash2, RefreshCw, Search, Filter, CheckCircle, Clock, AlertCircle, MoreVertical, Download, Eye } from 'lucide-react'
import UploadCard from '../components/UploadCard'
import { mockData, MOCK_DELAY } from '../services/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const STATUS_CONFIG = {
  indexed: { label: 'Indexed', icon: CheckCircle, color: 'text-volt-400', bg: 'bg-volt-400/10 border-volt-400/20' },
  processing: { label: 'Processing', icon: Clock, color: 'text-aurora-blue', bg: 'bg-aurora-blue/10 border-aurora-blue/20' },
  failed: { label: 'Failed', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' },
}

const FILE_COLORS = {
  'application/pdf': { ext: 'PDF', color: 'text-red-400', bg: 'bg-red-400/10' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'DOCX', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  'text/plain': { ext: 'TXT', color: 'text-ink-300', bg: 'bg-ink-300/10' },
}

function formatBytes(b) {
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1048576).toFixed(1)} MB`
}

function DocRow({ doc, onDelete, animDelay }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const status = STATUS_CONFIG[doc.status] || STATUS_CONFIG.processing
  const StatusIcon = status.icon
  const file = FILE_COLORS[doc.type] || { ext: '???', color: 'text-ink-400', bg: 'bg-ink-400/10' }

  const handleDelete = async () => {
    setDeleting(true)
    setMenuOpen(false)
    try {
      await MOCK_DELAY(700)
      onDelete(doc.id)
      toast.success(`${doc.name} deleted`)
    } catch {
      toast.error('Delete failed')
      setDeleting(false)
    }
  }

  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-2xl bg-ink-800/40 border border-ink-700/40 hover:border-ink-600/60 hover:bg-ink-800/60 transition-all group animate-slide-up ${deleting ? 'opacity-40 pointer-events-none' : ''}`}
      style={{ animationDelay: `${animDelay}ms` }}
    >
      {/* File type icon */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${file.bg}`}>
        <span className={`text-[11px] font-mono font-bold ${file.color}`}>{file.ext}</span>
      </div>

      {/* Name + meta */}
      <div className="flex-1 min-w-0">
        <p className="text-ink-100 text-sm font-medium truncate">{doc.name}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          <span className="text-ink-500 text-xs">{formatBytes(doc.size)}</span>
          {doc.chunks > 0 && (
            <span className="text-ink-600 text-xs font-mono">{doc.chunks} chunks</span>
          )}
          <span className="text-ink-600 text-xs">
            {format(new Date(doc.uploadedAt), 'MMM d, yyyy')}
          </span>
        </div>
      </div>

      {/* Status */}
      <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${status.bg} ${status.color}`}>
        <StatusIcon size={11} className={doc.status === 'processing' ? 'animate-spin' : ''} />
        {status.label}
      </div>

      {/* Actions */}
      <div className="relative">
        <button
          onClick={() => setMenuOpen(p => !p)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:text-ink-200 hover:bg-ink-700 transition-all opacity-0 group-hover:opacity-100"
        >
          <MoreVertical size={15} />
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-9 z-20 w-40 glass rounded-xl border border-ink-700/60 shadow-card overflow-hidden animate-slide-up">
              {[
                { icon: Eye, label: 'Preview', action: () => { toast('Preview coming soon'); setMenuOpen(false) } },
                { icon: Download, label: 'Download', action: () => { toast('Download coming soon'); setMenuOpen(false) } },
                { icon: RefreshCw, label: 'Re-index', action: () => { toast.success('Re-indexing started'); setMenuOpen(false) } },
              ].map(({ icon: Icon, label, action }) => (
                <button key={label} onClick={action} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-ink-300 hover:text-ink-100 hover:bg-ink-800 transition-colors">
                  <Icon size={13} />
                  {label}
                </button>
              ))}
              <div className="border-t border-ink-700/40" />
              <button
                onClick={handleDelete}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>

      {deleting && <RefreshCw size={15} className="text-ink-500 animate-spin flex-shrink-0" />}
    </div>
  )
}

export default function Documents() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [refreshKey, setRefreshKey] = useState(0)

  const loadDocs = async () => {
    setLoading(true)
    await MOCK_DELAY(700)
    setDocs(mockData.documents)
    setLoading(false)
  }

  useEffect(() => { loadDocs() }, [refreshKey])

  const filtered = docs.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || d.status === filter
    return matchSearch && matchFilter
  })

  const handleDelete = (id) => setDocs(prev => prev.filter(d => d.id !== id))

  const statusCounts = {
    all: docs.length,
    indexed: docs.filter(d => d.status === 'indexed').length,
    processing: docs.filter(d => d.status === 'processing').length,
    failed: docs.filter(d => d.status === 'failed').length,
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h2 className="text-ink-100 font-display font-bold text-2xl">Documents</h2>
          <p className="text-ink-400 text-sm mt-1">{docs.length} documents in your knowledge base</p>
        </div>
        <button onClick={() => setRefreshKey(k => k + 1)} className="btn-ghost flex items-center gap-2 text-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Upload card */}
      <UploadCard onUploadSuccess={() => setRefreshKey(k => k + 1)} />

      {/* Documents list */}
      <div className="card">
        {/* Filters + search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search documents…"
              className="input-field pl-9 py-2"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-ink-800/60 rounded-xl border border-ink-700/40">
            {Object.entries(statusCounts).map(([key, count]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  filter === key
                    ? 'bg-ink-700 text-ink-100'
                    : 'text-ink-500 hover:text-ink-300'
                }`}
              >
                {key} <span className="opacity-60">({count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl shimmer bg-ink-800" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-ink-800 border border-ink-700 flex items-center justify-center mx-auto mb-4">
              <FileText size={24} className="text-ink-600" />
            </div>
            <p className="text-ink-300 font-medium mb-1">No documents found</p>
            <p className="text-ink-600 text-sm">
              {search ? `No results for "${search}"` : 'Upload your first document above'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((doc, i) => (
              <DocRow key={doc.id} doc={doc} onDelete={handleDelete} animDelay={i * 40} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
