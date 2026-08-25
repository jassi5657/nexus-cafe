import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { logger } from '../lib/logger.js'

const router = Router()

const ACCESS_TOKEN_EXPIRES = '1h'
const REFRESH_TOKEN_EXPIRES = '7d'

function issueTokens(username) {
  const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES })
  const refreshToken = jwt.sign({ username, type: 'refresh' }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES,
  })
  return { token, refreshToken }
}

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {}

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' })
  }

  const validUsername = username === process.env.ADMIN_USERNAME
  const validPassword =
    validUsername && (await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH))

  if (!validUsername || !validPassword) {
    logger.warn('admin_login_failed', { username, ip: req.ip })
    return res.status(401).json({ error: 'Invalid username or password.' })
  }

  const { token, refreshToken } = issueTokens(username)
  logger.info('admin_login_success', { username, ip: req.ip })
  res.json({ token, refreshToken, username })
})

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body || {}

  if (!refreshToken) {
    return res.status(400).json({ error: 'refreshToken is required.' })
  }

  let payload
  try {
    payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
  } catch (err) {
    logger.warn('admin_refresh_failed', { reason: err.name, errorMessage: err.message, ip: req.ip })
    return res.status(401).json({ error: 'Invalid or expired refresh token.' })
  }

  if (payload.type !== 'refresh' || payload.username !== process.env.ADMIN_USERNAME) {
    logger.warn('admin_refresh_failed', { reason: 'unexpected_payload', ip: req.ip })
    return res.status(401).json({ error: 'Invalid or expired refresh token.' })
  }

  const tokens = issueTokens(payload.username)
  logger.info('admin_refresh_success', { username: payload.username, ip: req.ip })
  res.json({ ...tokens, username: payload.username })
})

export default router
