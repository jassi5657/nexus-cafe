import { Router } from 'express'
import { pool } from '../db.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

const VALID_CONSOLES = ['PS4', 'PS5', 'PC', 'PS2']

function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function toGame(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    genre: row.genre,
    consoles: typeof row.consoles === 'string' ? JSON.parse(row.consoles) : row.consoles,
    tag: row.tag,
    emoji: row.emoji,
    gradient: row.gradient,
    image_url: row.image_url,
  }
}

function validatePayload(body, { partial = false } = {}) {
  const errors = []
  const data = {}

  if (!partial || body.title !== undefined) {
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('title is required.')
    } else {
      data.title = body.title.trim()
    }
  }

  if (!partial || body.consoles !== undefined) {
    if (
      !Array.isArray(body.consoles) ||
      body.consoles.length === 0 ||
      !body.consoles.every((c) => VALID_CONSOLES.includes(c))
    ) {
      errors.push(`consoles must be a non-empty array from ${VALID_CONSOLES.join(', ')}.`)
    } else {
      data.consoles = body.consoles
    }
  }

  if (body.subtitle !== undefined) data.subtitle = String(body.subtitle || '')
  if (body.genre !== undefined) data.genre = String(body.genre || '')
  if (body.tag !== undefined) data.tag = body.tag ? String(body.tag) : null
  if (body.emoji !== undefined) data.emoji = String(body.emoji || '🎮')
  if (body.gradient !== undefined) {
    data.gradient = String(body.gradient || 'linear-gradient(135deg,#0d1b2a,#3fa7ff)')
  }
  if (body.image_url !== undefined) {
    data.image_url = body.image_url ? String(body.image_url).slice(0, 255) : null
  }

  return { errors, data }
}

router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM games ORDER BY created_at DESC')
  res.json(rows.map(toGame))
})

router.post('/', requireAdmin, async (req, res) => {
  const { errors, data } = validatePayload(req.body)
  if (errors.length) return res.status(400).json({ error: errors.join(' ') })

  let slug = slugify(data.title)
  const [existing] = await pool.query('SELECT id FROM games WHERE slug = ?', [slug])
  if (existing.length) slug = `${slug}-${Date.now().toString(36)}`

  const [result] = await pool.query(
    'INSERT INTO games (slug, title, subtitle, genre, consoles, tag, emoji, gradient, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      slug,
      data.title,
      data.subtitle || '',
      data.genre || '',
      JSON.stringify(data.consoles),
      data.tag || null,
      data.emoji || '🎮',
      data.gradient || 'linear-gradient(135deg,#0d1b2a,#3fa7ff)',
      data.image_url || null,
    ],
  )

  const [rows] = await pool.query('SELECT * FROM games WHERE id = ?', [result.insertId])
  res.status(201).json(toGame(rows[0]))
})

router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params
  const [existingRows] = await pool.query('SELECT * FROM games WHERE id = ?', [id])
  if (!existingRows.length) return res.status(404).json({ error: 'Game not found.' })

  const { errors, data } = validatePayload(req.body, { partial: true })
  if (errors.length) return res.status(400).json({ error: errors.join(' ') })

  const merged = { ...toGame(existingRows[0]), ...data }

  await pool.query(
    'UPDATE games SET title = ?, subtitle = ?, genre = ?, consoles = ?, tag = ?, emoji = ?, gradient = ?, image_url = ? WHERE id = ?',
    [
      merged.title,
      merged.subtitle || '',
      merged.genre || '',
      JSON.stringify(merged.consoles),
      merged.tag || null,
      merged.emoji || '🎮',
      merged.gradient,
      merged.image_url || null,
      id,
    ],
  )

  const [rows] = await pool.query('SELECT * FROM games WHERE id = ?', [id])
  res.json(toGame(rows[0]))
})

router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params
  const [result] = await pool.query('DELETE FROM games WHERE id = ?', [id])
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Game not found.' })
  res.status(204).send()
})

export default router
