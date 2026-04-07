import React, { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu, ChevronDown, User, LogOut, Settings, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', sub: 'Welcome back' },
  '/documents': { title: 'Documents', sub: 'Manage your knowledge base' },
  '/chat': { title: 'Chat', sub: 'Query your documents' },
  '/analytics': { title: 'Analytics', sub: 'Usage insights & metrics' },
}

export default function Navbar({ onMobileMenuClick }) {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const dropRef = useRef(null)

  const pageInfo = PAGE_TITLES[pathname] || { title: 'NeuralBase', sub: '' }

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropdownOpen(false)
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U'

  return (
    <header className="sticky top-0 z-30 h-16 glass border-b border-ink-700/40 flex items-center px-4 md:px-6 gap-4">
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuClick}
        className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-all"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-ink-100 font-display font-semibold text-lg leading-none truncate">
          {pageInfo.title}
        </h1>
        <p className="text-ink-400 text-xs mt-0.5 hidden sm:block">{pageInfo.sub}</p>
      </div>

      {/* Plan badge */}
      <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-volt-400/10 border border-volt-400/20">
        <Zap size={12} className="text-volt-400" fill="currentColor" />
        <span className="text-volt-400 text-xs font-display font-semibold uppercase tracking-wide">Pro Plan</span>
      </div>

      {/* Notifications */}
      <div className="relative" ref={dropRef}>
        <button
          onClick={() => { setNotifOpen(p => !p); setDropdownOpen(false) }}
          className="relative w-9 h-9 rounded-lg flex items-center justify-center text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-all"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-volt-400 rounded-full border-2 border-ink-900" />
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-12 w-72 glass rounded-2xl border border-ink-700/60 shadow-card animate-slide-up overflow-hidden">
            <div className="px-4 py-3 border-b border-ink-700/40">
              <p className="text-ink-100 font-display font-semibold text-sm">Notifications</p>
            </div>
            {[
              { msg: 'Q4-Financial-Report.pdf indexed', time: '2 min ago', dot: 'bg-volt-400' },
              { msg: 'Employee-Handbook processing…', time: '12 min ago', dot: 'bg-aurora-blue' },
              { msg: 'Monthly usage report ready', time: '1 hr ago', dot: 'bg-aurora-purple' },
            ].map((n, i) => (
              <div key={i} className="flex gap-3 px-4 py-3 hover:bg-ink-800/50 transition-colors cursor-pointer">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.dot}`} />
                <div>
                  <p className="text-ink-200 text-xs">{n.msg}</p>
                  <p className="text-ink-500 text-[11px] mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User dropdown */}
      <div className="relative">
        <button
          onClick={() => { setDropdownOpen(p => !p); setNotifOpen(false) }}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-ink-800 transition-all"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-volt-400/30 to-aurora-blue/30 border border-volt-400/20 flex items-center justify-center">
            <span className="text-volt-300 text-xs font-display font-bold">{initials}</span>
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-ink-200 text-xs font-medium leading-none">{user?.name || 'User'}</p>
            <p className="text-ink-500 text-[10px] mt-0.5 truncate max-w-[120px]">{user?.email || ''}</p>
          </div>
          <ChevronDown size={14} className={`text-ink-400 transition-transform hidden sm:block ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-12 w-52 glass rounded-2xl border border-ink-700/60 shadow-card animate-slide-up overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-ink-700/40">
              <p className="text-ink-200 text-sm font-medium">{user?.name}</p>
              <p className="text-ink-500 text-xs truncate">{user?.email}</p>
            </div>
            <div className="p-1.5">
              {[
                { icon: User, label: 'Profile', action: () => {} },
                { icon: Settings, label: 'Settings', action: () => {} },
              ].map(({ icon: Icon, label, action }) => (
                <button
                  key={label}
                  onClick={() => { action(); setDropdownOpen(false) }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-ink-300 hover:text-ink-100 hover:bg-ink-800 text-sm transition-all"
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
              <div className="border-t border-ink-700/40 mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 text-sm transition-all"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
