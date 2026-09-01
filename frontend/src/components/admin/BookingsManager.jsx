import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/useAuth.js'

const STATUS_FILTERS = ['All', 'pending', 'confirmed', 'cancelled']

export default function BookingsManager() {
  const { token } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')

  const refresh = useCallback(() => {
    const params = {}
    if (statusFilter !== 'All') params.status = statusFilter
    if (dateFilter) params.date = dateFilter

    return api.getBookings(token, params).then(setBookings).catch((err) => setError(err.message))
  }, [token, statusFilter, dateFilter])

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [refresh])

  const updateStatus = async (id, status) => {
    await api.updateBookingStatus(id, status, token)
    await refresh()
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>Bookings ({bookings.length})</h2>
        <div className="admin-booking-filters">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'All statuses' : s}
              </option>
            ))}
          </select>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>
      </div>

      {loading && <p className="games-status">Loading bookings…</p>}
      {error && <p className="games-status games-status-error">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <p className="games-status">No bookings match this filter.</p>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Time</th>
                <th>Plan</th>
                <th>Platform</th>
                <th>Game</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.customer_name}</td>
                  <td>{b.phone}</td>
                  <td>{b.booking_date}</td>
                  <td>{b.start_time?.slice(0, 5)}</td>
                  <td>
                    {b.duration_minutes}min · {b.players}P
                  </td>
                  <td>{b.platform}</td>
                  <td>{b.game_title || '—'}</td>
                  <td>{b.price != null ? `₹${b.price}` : '—'}</td>
                  <td>
                    <select
                      className={`admin-status-select admin-status-${b.status}`}
                      value={b.status}
                      onChange={(e) => updateStatus(b.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
