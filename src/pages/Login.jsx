import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Zap, ArrowRight, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      // Mock login — replace with real API call
      await new Promise(r => setTimeout(r, 1000))
      // Simulate: await login(form.email, form.password)
      // Mock user injection
      localStorage.setItem('nb_token', 'mock_jwt_token_' + Date.now())
      localStorage.setItem('nb_user', JSON.stringify({ name: 'Alex Morgan', email: form.email, role: 'admin' }))
      toast.success('Welcome back!')
      navigate('/dashboard')
      window.location.reload() // refresh auth state
    } catch (err) {
      const msg = err?.response?.data?.message || 'Invalid credentials'
      toast.error(msg)
      setErrors({ general: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-ink-950 flex">
      {/* Left — branding */}
      <div className="hidden lg:flex flex-col w-[45%] bg-ink-900 border-r border-ink-800 p-12 relative overflow-hidden">
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(rgba(168,245,0,1) 1px, transparent 1px), linear-gradient(90deg, rgba(168,245,0,1) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }} />
        {/* Glow blob */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-volt-400/5 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-volt-400/15 border border-volt-400/30 flex items-center justify-center">
              <Zap size={20} className="text-volt-400" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-xl text-ink-100">
              Neural<span className="text-volt-400">Base</span>
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <span className="tag bg-volt-400/10 text-volt-400 border border-volt-400/20 mb-4 inline-flex">
                RAG-as-a-Service Platform
              </span>
              <h2 className="text-4xl font-display font-bold text-ink-100 leading-tight">
                Your documents,<br />
                <span className="text-volt-400">instantly searchable</span>
              </h2>
              <p className="text-ink-400 mt-4 leading-relaxed">
                Upload PDFs, Word docs, and text files. Ask questions in natural language. Get accurate, cited answers in milliseconds.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { n: '48+', label: 'Documents indexed' },
                { n: '2.8k', label: 'Queries answered today' },
                { n: '99.9%', label: 'Uptime SLA' },
              ].map(({ n, label }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-ink-800/50 border border-ink-700/40">
                  <span className="text-volt-400 font-display font-bold text-lg w-16">{n}</span>
                  <span className="text-ink-400 text-sm">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 animate-fade-in">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-volt-400/15 border border-volt-400/30 flex items-center justify-center">
              <Zap size={20} className="text-volt-400" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-xl text-ink-100">
              Neural<span className="text-volt-400">Base</span>
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-display font-bold text-ink-100">Sign in</h1>
            <p className="text-ink-400 text-sm mt-1">Access your NeuralBase workspace</p>
          </div>

          {errors.general && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="you@company.com"
                  className={`input-field pl-10 ${errors.email ? 'border-red-500/50 focus:border-red-500' : ''}`}
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="label !mb-0">Password</label>
                <button type="button" className="text-volt-400 text-xs hover:text-volt-300 transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-500/50 focus:border-red-500' : ''}`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-ink-800" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-ink-950 px-3 text-ink-600 text-xs">or continue with</span>
            </div>
          </div>

          <button className="mt-4 w-full btn-secondary flex items-center justify-center gap-2 py-3">
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>

          <p className="text-center text-ink-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-volt-400 hover:text-volt-300 font-medium transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
