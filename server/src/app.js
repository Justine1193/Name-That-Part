// ─────────────────────────────────────────────────────────────────────────────
// app.js — builds the Express app. Think of it as a pipeline: every request
// passes through these middleware functions from top to bottom until one of
// them sends a response.
//
//   request → request id → log → security headers → CORS → read-only check
//           → rate limit → route → (not found) → error handler → response
// ─────────────────────────────────────────────────────────────────────────────
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { boardsRouter } from './routes/boards.js'
import { categoriesRouter } from './routes/categories.js'
import { quizRouter } from './routes/quiz.js'
import { termsRouter } from './routes/terms.js'
import { healthRouter } from './routes/health.js'
import { HttpError, errorHandler, notFound } from './lib/errors.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1) // correct visitor IPs (for rate limiting) behind a host's proxy

  // 1. Request id: a unique id per request, returned in a header and in errors.
  app.use((req, res, next) => {
    req.id = req.get('x-request-id') || randomUUID().slice(0, 8)
    res.set('X-Request-Id', req.id)
    next()
  })

  // 2. Logging: one line per request with status and duration.
  app.use((req, res, next) => {
    const started = performance.now()
    res.on('finish', () => {
      if (process.env.NODE_ENV === 'test') return
      const ms = (performance.now() - started).toFixed(0)
      console.log(`${new Date().toISOString()} [${req.id}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
    })
    next()
  })

  // 3. Security headers (helmet) and CORS (which websites may call us).
  app.use(helmet())
  const allowed = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',').map((s) => s.trim())
  app.use(
    '/api',
    cors({
      origin: (origin, callback) => callback(null, !origin || allowed.includes(origin)),
      methods: ['GET', 'HEAD', 'OPTIONS'],
    }),
  )

  // 4. This API is read-only: refuse anything that tries to change data.
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
    next(new HttpError(405, 'method_not_allowed', 'This API is read-only. Only GET requests are allowed.'))
  })

  // 5. Rate limit: each visitor (IP) gets N requests per minute.
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      limit: Number(process.env.RATE_LIMIT_PER_MINUTE ?? 120),
      standardHeaders: 'draft-7', // sends a RateLimit header
      legacyHeaders: false,
      handler: (req, res, next, options) =>
        next(new HttpError(options.statusCode, 'rate_limited', 'Too many requests. Please wait a minute and try again.')),
    }),
  )

  // 6. Routes.
  app.use('/api/health', healthRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/boards', boardsRouter)
  app.use('/api/quiz', quizRouter)
  app.use('/api/terms', termsRouter)
  app.use('/api', notFound)

  // 7. In production, also serve the built React app (client/dist).
  const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist')
  if (process.env.NODE_ENV === 'production' && existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1h' }))
    // Any other URL (like /boards/slider) gets index.html; React Router takes over.
    app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')))
  }

  // 8. Errors: always last.
  app.use(errorHandler)
  return app
}
