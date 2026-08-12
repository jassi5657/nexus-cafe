import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/useAuth.js'
import GameForm from './GameForm.jsx'

export default function GamesManager() {
  const { token } = useAuth()
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const refresh = () => api.getGames().then(setGames).catch((err) => setError(err.message))

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const handleCreate = async (data) => {
    setSubmitting(true)
    try {
      await api.createGame(data, token)
      setShowForm(false)
      await refresh()
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdate = async (data) => {
    setSubmitting(true)
    try {
      await api.updateGame(editing.id, data, token)
      setEditing(null)
      await refresh()
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (game) => {
    if (!window.confirm(`Remove "${game.title}" from the game list?`)) return
    await api.deleteGame(game.id, token)
    await refresh()
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <h2>Games ({games.length})</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditing(null)
            setShowForm((s) => !s)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          {showForm ? 'Close' : '+ Add Game'}
        </button>
      </div>

      {showForm && (
        <GameForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} submitting={submitting} />
      )}

      {editing && (
        <GameForm
          initial={editing}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(null)}
          submitting={submitting}
        />
      )}

      {loading && <p className="games-status">Loading games…</p>}
      {error && <p className="games-status games-status-error">{error}</p>}

      {!loading && !error && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Game</th>
                <th>Genre</th>
                <th>Platforms</th>
                <th>Tag</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {games.map((g) => (
                <tr key={g.id}>
                  <td className="admin-game-title-cell">
                    {g.image_url ? (
                      <img className="admin-game-thumb" src={g.image_url} alt={g.title} />
                    ) : (
                      <span className="admin-game-emoji">{g.emoji}</span>
                    )}
                    {g.title}
                  </td>
                  <td>{g.genre}</td>
                  <td>{g.consoles.join(', ')}</td>
                  <td>{g.tag}</td>
                  <td className="admin-table-actions">
                    <button
                      className="btn btn-ghost admin-btn-sm"
                      onClick={() => {
                        setShowForm(false)
                        setEditing(g)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      Edit
                    </button>
                    <button className="btn btn-ghost admin-btn-sm admin-btn-danger" onClick={() => handleDelete(g)}>
                      Delete
                    </button>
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
