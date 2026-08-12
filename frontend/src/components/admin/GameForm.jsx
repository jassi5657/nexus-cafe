import { useEffect, useRef, useState } from 'react'
import { CONSOLES, GENRES, GAME_TAGS } from '../../lib/constants.js'
import { api } from '../../lib/api.js'
import { useAuth } from '../../lib/useAuth.js'

const EMPTY = {
  title: '',
  subtitle: '',
  genre: '',
  consoles: [],
  tag: '',
  emoji: '🎮',
  gradient: 'linear-gradient(135deg,#0d1b2a,#3fa7ff)',
  image_url: null,
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export default function GameForm({ initial, onSubmit, onCancel, submitting }) {
  const { token } = useAuth()
  const [form, setForm] = useState(initial ? { ...EMPTY, ...initial } : EMPTY)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(initial?.image_url || null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)
  const objectUrlRef = useRef(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const toggleConsole = (c) => {
    setForm((f) => ({
      ...f,
      consoles: f.consoles.includes(c) ? f.consoles.filter((x) => x !== c) : [...f.consoles, c],
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be smaller than 5MB.')
      return
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const objectUrl = URL.createObjectURL(file)
    objectUrlRef.current = objectUrl

    setImageFile(file)
    setPreview(objectUrl)
  }

  const handleRemoveImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImageFile(null)
    setPreview(null)
    setForm((f) => ({ ...f, image_url: null }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.consoles.length === 0) {
      setError('Select at least one platform.')
      return
    }

    try {
      let image_url = form.image_url

      if (imageFile) {
        setUploading(true)
        const uploaded = await api.uploadImage(imageFile, token)
        image_url = uploaded.url
        setUploading(false)
      }

      await onSubmit({ ...form, image_url })
    } catch (err) {
      setUploading(false)
      setError(err.message)
    }
  }

  const busy = submitting || uploading

  return (
    <form className="admin-game-form" onSubmit={handleSubmit}>
      <div className="admin-form-row">
        <label className="book-field">
          <span>Title</span>
          <input type="text" required value={form.title} onChange={update('title')} />
        </label>
        <label className="book-field">
          <span>Subtitle / Studio</span>
          <input type="text" value={form.subtitle} onChange={update('subtitle')} />
        </label>
      </div>

      <div className="admin-form-row">
        <label className="book-field">
          <span>Genre</span>
          <select value={form.genre} onChange={update('genre')}>
            <option value="">Select a genre…</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label className="book-field">
          <span>Tag</span>
          <select value={form.tag || ''} onChange={update('tag')}>
            <option value="">No tag</option>
            {GAME_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="book-field">
        <legend>Platforms</legend>
        <div className="book-platform-options">
          {CONSOLES.map((c) => (
            <label key={c} className={`book-platform-chip ${form.consoles.includes(c) ? 'active' : ''}`}>
              <input type="checkbox" checked={form.consoles.includes(c)} onChange={() => toggleConsole(c)} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="admin-form-row">
        <label className="book-field">
          <span>Emoji (used as fallback if no image)</span>
          <input type="text" maxLength={4} value={form.emoji} onChange={update('emoji')} />
        </label>
        <label className="book-field">
          <span>Card Gradient (CSS, fallback background)</span>
          <input type="text" value={form.gradient} onChange={update('gradient')} />
        </label>
      </div>

      <label className="book-field">
        <span>Cover Image (PNG/JPEG/WEBP/AVIF/GIF, max 5MB)</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
          onChange={handleFileChange}
        />
      </label>

      {preview ? (
        <div className="admin-image-preview">
          <img src={preview} alt="Game cover preview" />
          <button type="button" className="btn btn-ghost admin-btn-sm" onClick={handleRemoveImage}>
            Remove Image
          </button>
        </div>
      ) : (
        <div className="admin-gradient-preview" style={{ background: form.gradient }}>
          {form.emoji} {form.title || 'Preview'}
        </div>
      )}

      {error && <p className="book-error">{error}</p>}

      <div className="admin-form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {uploading ? 'Uploading image…' : submitting ? 'Saving…' : 'Save Game'}
        </button>
      </div>
    </form>
  )
}
