import jwt from 'jsonwebtoken'
import { logger } from '../lib/logger.js'

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    logger.warn('auth_failed', {
      reason: 'missing_token',
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
    })
    return res.status(401).json({ error: 'Missing authorization token.' })
  }

  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch (err) {
    logger.warn('auth_failed', {
      reason: err.name,
      errorMessage: err.message,
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
    })
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }
}
