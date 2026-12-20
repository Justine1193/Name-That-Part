// db.js — one shared Prisma client for the whole server.
// Prisma opens a pool of database connections; creating many clients would
// waste them, so every file imports this single instance.
import { PrismaClient } from '@prisma/client'

// Which database address to use.
//  • Locally: DATABASE_URL from server/.env
//  • Supabase added through Vercel: POSTGRES_PRISMA_URL (set by the integration)
function databaseUrl() {
  let url = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL
  if (!url) return undefined
  // Online, the app connects through a connection "pooler" (Supabase: port
  // 6543; Neon: a host with "-pooler"). Prisma must be told with
  // pgbouncer=true, and a serverless function should only open 1 connection.
  const pooled = url.includes(':6543') || url.includes('-pooler')
  if (pooled) {
    const add = []
    if (!url.includes('pgbouncer=')) add.push('pgbouncer=true')
    if (!url.includes('connection_limit=')) add.push('connection_limit=1')
    if (add.length) url += (url.includes('?') ? '&' : '?') + add.join('&')
  }
  process.env.DATABASE_URL = url // schema.prisma reads env("DATABASE_URL")
  return url
}

export const prisma = new PrismaClient({
  datasourceUrl: databaseUrl(),
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
})
