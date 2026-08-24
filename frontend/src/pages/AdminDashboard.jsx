import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/useAuth.js'
import { useSeo } from '../lib/useSeo.js'
import GamesManager from '../components/admin/GamesManager.jsx'
import BookingsManager from '../components/admin/BookingsManager.jsx'
import ConsolesManager from '../components/admin/ConsolesManager.jsx'
import './AdminDashboard.css'

const TABS = ['Games', 'Bookings', 'Consoles']

export default function AdminDashboard() {
  useSeo({ title: 'Dashboard', path: '/admin', noindex: true })
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('Games')

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <section className="section admin-dashboard">
      <div className="container">
        <div className="admin-dashboard-header">
          <div>
            <span className="eyebrow">Admin</span>
            <h1 className="section-title">Dashboard</h1>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Log Out
          </button>
        </div>

        <div className="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={`admin-tab-btn ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Games' && <GamesManager />}
        {tab === 'Bookings' && <BookingsManager />}
        {tab === 'Consoles' && <ConsolesManager />}
      </div>
    </section>
  )
}
