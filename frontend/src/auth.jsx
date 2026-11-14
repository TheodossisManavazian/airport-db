import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from './api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// session = { role: 'customer' | 'staff', user: {...} } or null
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [goodbye, setGoodbye] = useState(false) // true right after logging out

  useEffect(() => {
    api('/auth/me')
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (role, username, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { role, username, password } })
    setSession(data)
    setGoodbye(false)
    return data
  }
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' })
    setGoodbye(true)
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ session, loading, goodbye, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Route guard: UX only. The backend enforces the same rule on every request.
export function RequireRole({ role, children }) {
  const { session, loading } = useAuth()
  if (loading) return <p>Loading...</p>
  if (!session) return <Navigate to="/login" replace />
  if (session.role !== role) return <Navigate to={`/${session.role}`} replace />
  return children
}
