import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import DashboardLayout from './components/DashboardLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Documents from './pages/Documents'
import Chat from './pages/Chat'
import Analytics from './pages/Analytics'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <AppLoader />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <AppLoader />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}

const AppLoader = () => (
  <div className="min-h-screen bg-ink-950 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-volt-400/20 border border-volt-400/30 flex items-center justify-center animate-pulse-slow">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L20 7V17L12 22L4 17V7L12 2Z" fill="#a8f500" opacity="0.8"/>
          <path d="M12 6L16 8.5V13.5L12 16L8 13.5V8.5L12 6Z" fill="#0a0a18"/>
        </svg>
      </div>
      <div className="flex gap-1">
        {[0,1,2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-volt-400 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  </div>
)

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
    <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="documents" element={<Documents />} />
      <Route path="chat" element={<Chat />} />
      <Route path="analytics" element={<Analytics />} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
)

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#14142a',
              color: '#e0e0eb',
              border: '1px solid #2a2a48',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'DM Sans, system-ui, sans-serif',
            },
            success: {
              iconTheme: { primary: '#a8f500', secondary: '#14142a' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#14142a' },
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
