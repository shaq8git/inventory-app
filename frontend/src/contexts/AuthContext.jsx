import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // On mount: restore session from token
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) { setLoading(false); return }

    api.get('/auth/me')
      .then(res => setUser(res.data))
      .catch(() => localStorage.removeItem('access_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    setError(null)
    const params = new URLSearchParams()
    params.append('username', email)
    params.append('password', password)

    const res = await api.post('/auth/token', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })

    localStorage.setItem('access_token', res.data.access_token)
    setUser(res.data.user)
    return res.data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('access_token')
    setUser(null)
  }, [])

  const isAdmin    = user?.role === 'admin'
  const isManager  = user?.role === 'manager'
  const isRequester= user?.role === 'requester'

  const can = useCallback((action) => {
    if (!user) return false
    const permissions = {
      admin:     ['view_users','manage_users','manage_items','manage_categories','manage_suppliers','view_requisitions','manage_requisitions','view_reports','basic_setup'],
      manager:   ['manage_items','view_requisitions','manage_requisitions','view_reports'],
      requester: ['view_items','create_requisition','view_own_requisitions'],
    }
    return permissions[user.role]?.includes(action) ?? false
  }, [user])

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, isAdmin, isManager, isRequester, can }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
