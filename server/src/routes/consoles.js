import { Router } from 'express'
import { pool } from '../db.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

const VALID_CONSOLES = ['PS4', 'PS5', 'PC', 'PS2']

router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT id, available FROM consoles ORDER BY id')
  res.json(rows.map((r) => ({ id: r.id, available: !!r.available })))
})

router.patch('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params
  const { available } = req.body || {}

  if (!VALID_CONSOLES.includes(id)) {
    return res.status(404).json({ error: 'Unknown console.' })
  }
  if (typeof available !== 'boolean') {
    return res.status(400).json({ error: 'available must be a boolean.' })
  }

  await pool.query(
    'INSERT INTO consoles (id, available) VALUES (?, ?) ON DUPLICATE KEY UPDATE available = ?',
    [id, available, available],
  )

  const [rows] = await pool.query('SELECT id, available FROM consoles WHERE id = ?', [id])
  res.json({ id: rows[0].id, available: !!rows[0].available })
})

export default router
