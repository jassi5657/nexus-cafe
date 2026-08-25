import { useState } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../lib/useAuth.js'
import { useSeo } from '../lib/useSeo.js'
import './AdminLogin.css'

export default function AdminLogin() {
  useSeo({ title: 'Admin Login', path: '/admin/login', noindex: true })
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(username, password)
      navigate(location.state?.from || '/admin', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section admin-login-page">
      <div className="container admin-login-inner">
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <span className="eyebrow">Staff Only</span>
          <h1 className="section-title">Admin Login</h1>
          <p className="section-sub">Manage games and bookings for NEXUS Gaming Cafe.</p>

          {location.state?.from && (
            <p className="book-error">Your session has expired. Please sign in again.</p>
          )}

          <label className="book-field">
            <span>Username</span>
            <input
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>

          <label className="book-field">
            <span>Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p className="book-error">{error}</p>}

          <button type="submit" className="btn btn-primary book-submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  )
}
