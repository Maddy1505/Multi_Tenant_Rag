import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('nb_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const storedUser = localStorage.getItem('nb_user')
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)) } catch {}
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/login', { email, password })
    const { token: tk, user: u } = res.data
    localStorage.setItem('nb_token', tk)
    localStorage.setItem('nb_user', JSON.stringify(u))
    api.defaults.headers.common['Authorization'] = `Bearer ${tk}`
    setToken(tk)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/register', { name, email, password })
    const { token: tk, user: u } = res.data
    localStorage.setItem('nb_token', tk)
    localStorage.setItem('nb_user', JSON.stringify(u))
    api.defaults.headers.common['Authorization'] = `Bearer ${tk}`
    setToken(tk)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('nb_token')
    localStorage.removeItem('nb_user')
    delete api.defaults.headers.common['Authorization']
    setToken(null)
    setUser(null)
    toast.success('Logged out successfully')
  }, [])

  const isAuthenticated = !!token && !!user

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
