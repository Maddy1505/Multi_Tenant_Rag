import React, { useState, useEffect } from 'react'
import { FileText, MessageSquare, Users, Clock, TrendingUp, TrendingDown, Upload, Search, ChevronRight, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { mockData, MOCK_DELAY } from '../services/api'
import { formatDistanceToNow } from 'date-fns'

const StatCard = ({ icon: Icon, label, value, change, color, sub, loading }) => (
  <div className="stat-card animate-slide-up">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={18} />
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 text-xs font-mono px-2 py-1 rounded-lg ${
          change >= 0 ? 'text-volt-400 bg-volt-400/10' : 'text-red-400 bg-red-400/10'
        }`}>
          {change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {change >= 0 ? '+' : ''}{change}%
        </div>
      )}
    </div>
    {loading ? (
      <>
        <div className="h-7 w-24 rounded-lg shimmer bg-ink-800 mb-1" />
        <div className="h-3 w-32 rounded-md shimmer bg-ink-800" />
      </>
    ) : (
      <>
        <p className="text-2xl font-display font-bold text-ink-100 mb-1">{value}</p>
        <p className="text-ink-400 text-sm">{label}</p>
        {sub && <p className="text-ink-500 text-xs mt-1">{sub}</p>}
      </>
    )}
  </div>
)

const ActivityItem = ({ item }) => {
  const isUpload = item.type === 'upload'
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-800/50 transition-colors group cursor-default">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
        isUpload ? 'bg-aurora-blue/15 text-aurora-blue' : 'bg-volt-400/15 text-volt-400'
      }`}>
        {isUpload ? <Upload size={14} /> : <Search size={14} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-ink-300 text-sm font-medium truncate">
            {isUpload ? item.doc : `"${item.query}"`}
          </span>
        </div>
        <p className="text-ink-500 text-xs">
          {item.user} · {item.time}
        </p>
      </div>
      <span className={`tag text-[10px] flex-shrink-0 ${
        isUpload ? 'bg-aurora-blue/10 text-aurora-blue' : 'bg-volt-400/10 text-volt-400'
      }`}>
        {isUpload ? 'Upload' : 'Query'}
      </span>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      await MOCK_DELAY(600)
      setData(mockData)
      setLoading(false)
    }
    load()
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const stats = [
    {
      icon: FileText,
      label: 'Total Documents',
      value: data?.summary.totalDocuments || '—',
      change: data?.summary.documentsChange,
      color: 'bg-aurora-blue/15 text-aurora-blue',
      sub: 'In knowledge base',
    },
    {
      icon: MessageSquare,
      label: 'Total Queries',
      value: data?.summary.totalQueries.toLocaleString() || '—',
      change: data?.summary.queriesChange,
      color: 'bg-volt-400/15 text-volt-400',
      sub: 'Last 30 days',
    },
    {
      icon: Users,
      label: 'Active Users',
      value: data?.summary.activeUsers || '—',
      change: data?.summary.usersChange,
      color: 'bg-aurora-purple/15 text-aurora-purple',
      sub: 'This week',
    },
    {
      icon: Clock,
      label: 'Avg Response',
      value: data?.summary.avgResponseTime || '—',
      color: 'bg-aurora-teal/15 text-aurora-teal',
      sub: 'p50 latency',
    },
  ]

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Welcome */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h2 className="text-ink-100 font-display font-bold text-2xl">
            {greeting()}, {user?.name?.split(' ')[0] || 'there'} 👋
          </h2>
          <p className="text-ink-400 text-sm mt-1">Here's what's happening in your workspace today.</p>
        </div>
        <div className="hidden md:flex gap-2">
          <button onClick={() => navigate('/documents')} className="btn-secondary text-sm flex items-center gap-2">
            <Upload size={15} />
            Upload Doc
          </button>
          <button onClick={() => navigate('/chat')} className="btn-primary text-sm flex items-center gap-2">
            <Zap size={15} fill="currentColor" />
            Ask AI
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} loading={loading} />
        ))}
      </div>

      {/* Main content */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent activity */}
        <div className="lg:col-span-2 card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-ink-100">Recent Activity</h3>
            <button className="text-volt-400 text-sm hover:text-volt-300 flex items-center gap-1 transition-colors">
              View all <ChevronRight size={14} />
            </button>
          </div>
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 rounded-xl shimmer bg-ink-800" />
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {(data?.activity || []).slice(0, 6).map(item => (
                <ActivityItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Quick actions + plan */}
        <div className="space-y-4">
          {/* Quick actions */}
          <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="font-display font-semibold text-ink-100 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { icon: Upload, label: 'Upload documents', sub: 'PDF, DOCX, TXT', to: '/documents', color: 'text-aurora-blue' },
                { icon: MessageSquare, label: 'Start chatting', sub: 'Query your knowledge base', to: '/chat', color: 'text-volt-400' },
                { icon: FileText, label: 'View analytics', sub: 'Usage stats & insights', to: '/analytics', color: 'text-aurora-purple' },
              ].map(({ icon: Icon, label, sub, to, color }) => (
                <button
                  key={label}
                  onClick={() => navigate(to)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-ink-800/60 transition-all text-left group"
                >
                  <div className={`w-8 h-8 rounded-lg bg-ink-800 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform ${color}`}>
                    <Icon size={15} />
                  </div>
                  <div>
                    <p className="text-ink-200 text-sm font-medium">{label}</p>
                    <p className="text-ink-500 text-xs">{sub}</p>
                  </div>
                  <ChevronRight size={14} className="ml-auto text-ink-600 group-hover:text-ink-400 group-hover:translate-x-0.5 transition-all" />
                </button>
              ))}
            </div>
          </div>

          {/* Plan usage */}
          <div className="card animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-ink-100 text-sm">Plan Usage</h3>
              <span className="tag bg-volt-400/10 text-volt-400 border border-volt-400/20 text-[10px]">Pro</span>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Tokens', used: 1240000, total: 5000000, color: 'bg-volt-400' },
                { label: 'Queries', used: 2847, total: 10000, color: 'bg-aurora-blue' },
                { label: 'Documents', used: 48, total: 200, color: 'bg-aurora-purple' },
              ].map(({ label, used, total, color }) => {
                const pct = Math.round((used / total) * 100)
                return (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-ink-400">{label}</span>
                      <span className="text-ink-300 font-mono">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
            <button className="mt-4 w-full py-2 rounded-xl border border-ink-700 text-ink-400 hover:text-ink-200 hover:border-ink-600 text-xs transition-all">
              Upgrade Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
