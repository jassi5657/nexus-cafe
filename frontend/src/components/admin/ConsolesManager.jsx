import { useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/useAuth.js'
import { useConsoles } from '../../lib/useConsoles.js'

const LABELS = {
  PS4: 'PlayStation 4',
  PS5: 'PlayStation 5',
  PC: 'Gaming PC',
}

export default function ConsolesManager() {
  const { token } = useAuth()
  const { consoles, loading, error } = useConsoles()
  const [items, setItems] = useState(null)
  const [savingId, setSavingId] = useState(null)
  const [saveError, setSaveError] = useState(null)

  const list = items ?? consoles

  const toggle = async (id, current) => {
    setSavingId(id)
    setSaveError(null)
    try {
      const updated = await api.updateConsoleAvailability(id, !current, token)
      setItems((prev) => (prev ?? consoles).map((c) => (c.id === id ? updated : c)))
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>Consoles</h2>
      </div>
      <p className="section-sub admin-consoles-hint">
        Toggle a console off while it's not ready yet (e.g. PS5 before launch). Unavailable
        consoles can't be selected on the public booking page.
      </p>

      {loading && <p className="games-status">Loading consoles…</p>}
      {error && <p className="games-status games-status-error">{error}</p>}
      {saveError && <p className="games-status games-status-error">{saveError}</p>}

      {!loading && !error && (
        <div className="admin-consoles-grid">
          {list.map((c) => (
            <div key={c.id} className="admin-console-card">
              <div>
                <p className="admin-console-name">{c.id}</p>
                <p className="admin-console-label">{LABELS[c.id] || c.id}</p>
              </div>
              <button
                type="button"
                className={`admin-toggle ${c.available ? 'on' : 'off'}`}
                onClick={() => toggle(c.id, c.available)}
                disabled={savingId === c.id}
                aria-pressed={c.available}
              >
                <span className="admin-toggle-knob" />
              </button>
              <span className={`badge ${c.available ? 'badge-green' : 'badge-pink'}`}>
                {c.available ? 'Available' : 'Not Available'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
