import { useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { AuthContext } from './auth-context.js'

const STORAGE_KEY = 'nexus_admin_token'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY))

  const login = async (username, password) => {
    const { token: newToken } = await api.adminLogin(username, password)
    localStorage.setItem(STORAGE_KEY, newToken)
    setToken(newToken)
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setToken(null)
  }

  const value = useMemo(() => ({ token, isAuthenticated: !!token, login, logout }), [token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
