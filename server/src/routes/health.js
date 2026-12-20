// /api/health — "are you alive?" Used by you, by hosting providers and by
// uptime monitors. It also checks the database with the cheapest query there is.
import { Router } from 'express'
import { prisma } from '../db.js'

export const healthRouter = Router()

healthRouter.get('/', async (req, res) => {
  const started = Date.now()
  let database = 'up'
  try {
    await prisma.$queryRaw`SELECT 1`
  } catch {
    database = 'down'
  }
  const ok = database === 'up'
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'degraded',
    database,
    dbLatencyMs: Date.now() - started,
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString(),
  })
})
