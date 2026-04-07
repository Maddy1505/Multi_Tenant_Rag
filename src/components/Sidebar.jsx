import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileText, MessageSquare, BarChart3,
  ChevronLeft, ChevronRight, Zap, Settings, HelpCircle, X
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
]

const BOTTOM_ITEMS = [
  { to: '/settings', icon: Settings, label: 'Settings' },
  { to: '/help', icon: HelpCircle, label: 'Help & Docs' },
]

export default function Sidebar({ collapsed, mobileOpen, onMobileClose, onToggleCollapse }) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50 hidden lg:flex flex-col
          bg-ink-900/95 backdrop-blur border-r border-ink-700/40
          transition-all duration-300 ease-out
          ${collapsed ? 'w-[72px]' : 'w-[240px]'}
        `}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50 flex flex-col lg:hidden
          bg-ink-900 w-[260px]
          transition-transform duration-300 ease-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="absolute top-4 right-4">
          <button
            onClick={onMobileClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:text-ink-100 hover:bg-ink-800 transition-all"
          >
            <X size={16} />
          </button>
        </div>
        <SidebarContent collapsed={false} onToggleCollapse={null} onMobileClose={onMobileClose} />
      </aside>
    </>
  )
}

function SidebarContent({ collapsed, onToggleCollapse, onMobileClose }) {
  return (
    <>
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b border-ink-700/40 flex-shrink-0 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-8 h-8 rounded-lg bg-volt-400/15 border border-volt-400/30 flex items-center justify-center flex-shrink-0 volt-glow">
          <Zap size={16} className="text-volt-400" fill="currentColor" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <span className="text-ink-100 font-display font-700 text-lg tracking-tight leading-none">Neural</span>
            <span className="text-volt-400 font-display font-700 text-lg tracking-tight leading-none">Base</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="text-ink-500 text-[10px] font-display uppercase tracking-widest px-3 pb-2 pt-1">
            Navigation
          </p>
        )}
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onMobileClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
            {!collapsed && (
              <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight size={14} className="text-ink-500" />
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Usage indicator */}
      {!collapsed && (
        <div className="mx-3 mb-3 p-3 rounded-xl bg-ink-800/60 border border-ink-700/40 animate-fade-in">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-ink-400 font-medium">Token Usage</span>
            <span className="text-volt-400 font-mono">24.8%</span>
          </div>
          <div className="h-1.5 bg-ink-700 rounded-full overflow-hidden">
            <div className="h-full w-[24.8%] bg-volt-400 rounded-full" style={{ boxShadow: '0 0 8px rgba(168,245,0,0.5)' }} />
          </div>
          <p className="text-ink-500 text-[10px] mt-1.5">1.24M / 5M tokens</p>
        </div>
      )}

      {/* Bottom nav */}
      <div className={`p-3 border-t border-ink-700/40 space-y-1`}>
        {BOTTOM_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onMobileClose}
            className={`sidebar-link ${collapsed ? 'justify-center px-0' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon size={16} className="flex-shrink-0 text-ink-500" />
            {!collapsed && <span className="text-ink-400 text-sm">{label}</span>}
          </NavLink>
        ))}

        {/* Collapse toggle (desktop only) */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={`w-full sidebar-link ${collapsed ? 'justify-center px-0' : ''}`}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            {collapsed ? (
              <ChevronRight size={16} className="text-ink-500" />
            ) : (
              <>
                <ChevronLeft size={16} className="text-ink-500" />
                <span className="text-ink-400 text-sm">Collapse</span>
              </>
            )}
          </button>
        )}
      </div>
    </>
  )
}
