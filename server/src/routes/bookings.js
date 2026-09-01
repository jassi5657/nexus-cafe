import { Router } from 'express'
import { pool } from '../db.js'
import { requireAdmin } from '../middleware/auth.js'
import { sendBookingNotification } from '../lib/mailer.js'

const router = Router()

const VALID_PLATFORMS = ['PS4', 'PS5', 'PC', 'PS2']
const VALID_DURATIONS = [30, 60]
const VALID_STATUSES = ['pending', 'confirmed', 'cancelled']

// Mirrors frontend/src/lib/constants.js PLANS/NOSTALGIA_PRICES - kept server-side so price can't be tampered with.
const PLAN_PRICES = { '30-1': 70, '60-1': 120, '60-2': 200 }
const NOSTALGIA_PRICES = { '30-1': 50, '60-1': 100 }

async function computePrice(duration_minutes, players, game_title) {
  const key = `${duration_minutes}-${players}`
  const basePrice = PLAN_PRICES[key]
  if (basePrice === undefined) return null

  const [gameRows] = await pool.query('SELECT tag FROM games WHERE title = ? LIMIT 1', [game_title])
  const tag = gameRows[0]?.tag
  if (tag === 'Nostalgia' && NOSTALGIA_PRICES[key] !== undefined) {
    return NOSTALGIA_PRICES[key]
  }
  return basePrice
}

function validateBooking(body) {
  const errors = []

  if (!body.customer_name || !String(body.customer_name).trim()) {
    errors.push('customer_name is required.')
  }
  if (!body.phone || !/^[0-9]{10}$/.test(String(body.phone).trim())) {
    errors.push('A valid 10-digit phone number is required.')
  }
  if (!body.booking_date || Number.isNaN(Date.parse(body.booking_date))) {
    errors.push('A valid booking_date (YYYY-MM-DD) is required.')
  }
  if (!body.start_time || !/^([01]\d|2[0-3]):([0-5]\d)$/.test(String(body.start_time))) {
    errors.push('A valid start_time (HH:MM) is required.')
  }
  if (!VALID_DURATIONS.includes(Number(body.duration_minutes))) {
    errors.push(`duration_minutes must be one of ${VALID_DURATIONS.join(', ')}.`)
  }
  if (![1, 2].includes(Number(body.players))) {
    errors.push('players must be 1 or 2.')
  }
  if (!VALID_PLATFORMS.includes(body.platform)) {
    errors.push(`platform must be one of ${VALID_PLATFORMS.join(', ')}.`)
  }
  if (!body.game_title || !String(body.game_title).trim()) {
    errors.push('game_title is required.')
  }

  return errors
}

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number)
  return h * 60 + m
}

function overlaps(startA, durationA, startB, durationB) {
  const aStart = toMinutes(startA)
  const aEnd = aStart + Number(durationA)
  const bStart = toMinutes(startB)
  const bEnd = bStart + Number(durationB)
  return aStart < bEnd && aEnd > bStart
}

router.get('/availability', async (req, res) => {
  const { date, platform } = req.query

  if (!date || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ error: 'A valid date query param is required.' })
  }
  if (!VALID_PLATFORMS.includes(platform)) {
    return res.status(400).json({ error: `platform must be one of ${VALID_PLATFORMS.join(', ')}.` })
  }

  const [rows] = await pool.query(
    `SELECT start_time, duration_minutes FROM bookings
     WHERE booking_date = ? AND platform = ? AND status = 'confirmed'`,
    [date, platform],
  )
  res.json(rows)
})

router.get('/', requireAdmin, async (req, res) => {
  const { date, status } = req.query
  const clauses = []
  const params = []

  if (date) {
    clauses.push('booking_date = ?')
    params.push(date)
  }
  if (status && VALID_STATUSES.includes(status)) {
    clauses.push('status = ?')
    params.push(status)
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  const [rows] = await pool.query(
    `SELECT * FROM bookings ${where} ORDER BY booking_date DESC, start_time DESC`,
    params,
  )
  res.json(rows)
})

router.post('/', async (req, res) => {
  const errors = validateBooking(req.body)
  if (errors.length) return res.status(400).json({ error: errors.join(' ') })

  const {
    customer_name,
    phone,
    booking_date,
    start_time,
    duration_minutes,
    players,
    platform,
    game_title,
    notes,
  } = req.body

  const [consoleRows] = await pool.query('SELECT available FROM consoles WHERE id = ?', [platform])
  if (consoleRows.length && !consoleRows[0].available) {
    return res.status(400).json({ error: `${platform} is not available for booking yet.` })
  }

  const [existing] = await pool.query(
    `SELECT start_time, duration_minutes FROM bookings
     WHERE booking_date = ? AND platform = ? AND status = 'confirmed'`,
    [booking_date, platform],
  )
  const hasConflict = existing.some((b) =>
    overlaps(start_time, duration_minutes, b.start_time, b.duration_minutes),
  )
  if (hasConflict) {
    return res
      .status(409)
      .json({ error: 'That time slot is already booked on this platform. Please choose another slot.' })
  }

  const trimmedGameTitle = String(game_title).trim()
  const price = await computePrice(Number(duration_minutes), Number(players), trimmedGameTitle)

  const [result] = await pool.query(
    `INSERT INTO bookings
      (customer_name, phone, booking_date, start_time, duration_minutes, players, platform, game_title, price, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(customer_name).trim(),
      String(phone).trim(),
      booking_date,
      start_time,
      Number(duration_minutes),
      Number(players),
      platform,
      trimmedGameTitle,
      price,
      notes ? String(notes).slice(0, 255) : null,
    ],
  )

  const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [result.insertId])
  res.status(201).json(rows[0])

  sendBookingNotification(rows[0])
})

router.patch('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params
  const { status } = req.body || {}

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${VALID_STATUSES.join(', ')}.` })
  }

  const [result] = await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id])
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Booking not found.' })

  const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [id])
  res.json(rows[0])
})

export default router
