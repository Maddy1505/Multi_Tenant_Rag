import React, { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { TrendingUp, Zap, Clock, Target, ChevronDown } from 'lucide-react'
import { mockData, MOCK_DELAY } from '../services/api'

const COLORS = ['#a8f500', '#4fc3f7', '#ce93d8', '#f48fb1']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass rounded-xl border border-ink-700/60 px-3 py-2.5 shadow-card text-xs">
      <p className="text-ink-400 mb-1.5 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-ink-300">{p.name}:</span>
          <span className="text-ink-100 font-mono font-medium">
            {typeof p.value === 'number' && p.value > 1000
              ? `${(p.value / 1000).toFixed(1)}k`
              : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

const MetricCard = ({ icon: Icon, label, value, sub, color, loading }) => (
  <div className="stat-card">
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
      <Icon size={16} />
    </div>
    {loading ? (
      <>
        <div className="h-6 w-20 rounded shimmer bg-ink-800 mb-1" />
        <div className="h-3 w-28 rounded shimmer bg-ink-800" />
      </>
    ) : (
      <>
        <p className="text-xl font-display font-bold text-ink-100">{value}</p>
        <p className="text-ink-400 text-xs mt-0.5">{label}</p>
        {sub && <p className="text-ink-600 text-[10px] mt-1">{sub}</p>}
      </>
    )}
  </div>
)

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState('14d')

  useEffect(() => {
    MOCK_DELAY(800).then(() => {
      setData(mockData)
      setLoading(false)
    })
  }, [])

  const metrics = [
    {
      icon: TrendingUp,
      label: 'Total Queries',
      value: data ? data.usageStats.totalQueries.toLocaleString() : '—',
      sub: `${Math.round(data?.usageStats.totalQueries / 30)} avg / day`,
      color: 'bg-volt-400/15 text-volt-400',
    },
    {
      icon: Zap,
      label: 'Tokens Used',
      value: data ? `${(data.usageStats.totalTokens / 1000000).toFixed(2)}M` : '—',
      sub: `${Math.round((data?.usageStats.totalTokens / data?.usageStats.tokenLimit) * 100)}% of plan limit`,
      color: 'bg-aurora-blue/15 text-aurora-blue',
    },
    {
      icon: Clock,
      label: 'Avg Latency',
      value: data ? `${data.usageStats.avgLatency}ms` : '—',
      sub: `p95: ${data?.usageStats.p95Latency}ms`,
      color: 'bg-aurora-purple/15 text-aurora-purple',
    },
    {
      icon: Target,
      label: 'Accuracy Score',
      value: '94.2%',
      sub: 'Based on user feedback',
      color: 'bg-aurora-teal/15 text-aurora-teal',
    },
  ]

  return (
    <div className="space-y-6 max-w-7xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-ink-100 font-display font-bold text-2xl">Analytics</h2>
          <p className="text-ink-400 text-sm mt-1">Usage insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={range}
              onChange={e => setRange(e.target.value)}
              className="input-field pr-8 py-2 text-sm appearance-none cursor-pointer"
            >
              <option value="7d">Last 7 days</option>
              <option value="14d">Last 14 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} {...m} loading={loading} />
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Queries over time */}
        <div className="lg:col-span-2 card animate-slide-up">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-ink-100">Query Volume</h3>
              <p className="text-ink-500 text-xs mt-0.5">Queries per day over time</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-ink-400">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-volt-400 rounded inline-block" />Queries</span>
            </div>
          </div>
          {loading ? (
            <div className="h-52 shimmer rounded-xl bg-ink-800" />
          ) : (
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={mockData.queryTimeSeries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="voltGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a8f500" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#a8f500" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e38" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#60608a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#60608a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="queries"
                  name="Queries"
                  stroke="#a8f500"
                  strokeWidth={2}
                  fill="url(#voltGrad)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#a8f500', stroke: '#0a0a18', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Query types pie */}
        <div className="card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="mb-5">
            <h3 className="font-display font-semibold text-ink-100">Query Types</h3>
            <p className="text-ink-500 text-xs mt-0.5">Distribution by category</p>
          </div>
          {loading ? (
            <div className="h-52 shimmer rounded-xl bg-ink-800" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={mockData.usageStats.queryTypes}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {mockData.usageStats.queryTypes.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) =>
                      active && payload?.[0] ? (
                        <div className="glass rounded-xl border border-ink-700/60 px-3 py-2 text-xs shadow-card">
                          <p className="text-ink-100 font-medium">{payload[0].name}</p>
                          <p className="text-volt-400 font-mono">{payload[0].value}%</p>
                        </div>
                      ) : null
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {mockData.usageStats.queryTypes.map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[i] }} />
                      <span className="text-ink-400 text-xs">{item.name}</span>
                    </div>
                    <span className="text-ink-300 text-xs font-mono">{item.value}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Token usage over time */}
        <div className="card animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-ink-100">Token Usage</h3>
              <p className="text-ink-500 text-xs mt-0.5">Tokens consumed per day</p>
            </div>
          </div>
          {loading ? (
            <div className="h-48 shimmer rounded-xl bg-ink-800" />
          ) : (
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={mockData.queryTimeSeries} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4fc3f7" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#4fc3f7" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e38" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#60608a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#60608a', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,195,247,0.05)' }} />
                <Bar dataKey="tokens" name="Tokens" fill="url(#blueGrad)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top documents */}
        <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="mb-5">
            <h3 className="font-display font-semibold text-ink-100">Top Documents</h3>
            <p className="text-ink-500 text-xs mt-0.5">Most queried knowledge sources</p>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-10 shimmer rounded-lg bg-ink-800" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {mockData.usageStats.topSources.map((src, i) => {
                const max = mockData.usageStats.topSources[0].queries
                const pct = Math.round((src.queries / max) * 100)
                return (
                  <div key={src.name}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-ink-300 truncate max-w-[70%] flex items-center gap-2">
                        <span className="text-ink-600 font-mono w-4">#{i + 1}</span>
                        {src.name}
                      </span>
                      <span className="text-ink-400 font-mono flex-shrink-0">{src.queries.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          background: `${COLORS[i % COLORS.length]}`,
                          opacity: 0.7 + (i === 0 ? 0.3 : 0),
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Usage vs Limit */}
      <div className="card animate-slide-up" style={{ animationDelay: '0.25s' }}>
        <h3 className="font-display font-semibold text-ink-100 mb-5">Plan Limits</h3>
        <div className="grid sm:grid-cols-3 gap-6">
          {[
            { label: 'Tokens', used: 1240000, limit: 5000000, color: '#a8f500', format: v => `${(v/1000000).toFixed(2)}M` },
            { label: 'Queries', used: 2847, limit: 10000, color: '#4fc3f7', format: v => v.toLocaleString() },
            { label: 'Documents', used: 48, limit: 200, color: '#ce93d8', format: v => v },
          ].map(({ label, used, limit, color, format }) => {
            const pct = Math.round((used / limit) * 100)
            return (
              <div key={label}>
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-ink-300 font-medium">{label}</span>
                  <span className="font-mono text-ink-400">{format(used)} / {format(limit)}</span>
                </div>
                <div className="h-3 bg-ink-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      background: color,
                      boxShadow: `0 0 10px ${color}40`,
                    }}
                  />
                </div>
                <div className="flex justify-between mt-1.5">
                  <span className="text-ink-600 text-xs">{pct}% used</span>
                  <span className="text-ink-600 text-xs">{format(limit - used)} remaining</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
