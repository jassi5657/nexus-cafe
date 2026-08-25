import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import {
  AUTH_EXPIRED_EVENT,
  TOKEN_STORAGE_KEY,
  TOKENS_REFRESHED_EVENT,
  clearStoredTokens,
  storeTokens,
} from '../lib/auth-storage.js'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))

  const login = async (username, password) => {
    const { token: newToken, refreshToken } = await api.adminLogin(username, password)
    storeTokens(newToken, refreshToken)
    setToken(newToken)
  }

  const logout = () => {
    clearStoredTokens()
    setToken(null)
  }

  useEffect(() => {
    const handleExpired = () => setToken(null)
    const handleRefreshed = (e) => setToken(e.detail.token)
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    window.addEventListener(TOKENS_REFRESHED_EVENT, handleRefreshed)
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
      window.removeEventListener(TOKENS_REFRESHED_EVENT, handleRefreshed)
    }
  }, [])

  const value = useMemo(() => ({ token, isAuthenticated: !!token, login, logout }), [token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
