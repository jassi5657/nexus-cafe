import 'dotenv/config'
import 'express-async-errors'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import cors from 'cors'
import { logger } from './lib/logger.js'
import gamesRouter from './routes/games.js'
import bookingsRouter from './routes/bookings.js'
import adminRouter from './routes/admin.js'
import uploadsRouter from './routes/uploads.js'
import consolesRouter from './routes/consoles.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.use(cors())
app.use(express.json())
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    logger.info('request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - start,
      ip: req.ip,
    })
  })
  next()
})
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', 'uploads'), { maxAge: '30d', immutable: true }),
)

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/games', gamesRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/admin', adminRouter)
app.use('/api/uploads', uploadsRouter)
app.use('/api/consoles', consolesRouter)

app.use((err, req, res, next) => {
  logger.error('unhandled_error', {
    method: req.method,
    path: req.originalUrl,
    errorMessage: err.message,
    stack: err.stack,
  })
  res.status(500).json({ error: 'Internal server error.' })
})

const port = process.env.PORT || 4000
app.listen(port, () => logger.info(`Cafe API listening on http://localhost:${port}`))
