// db.js — one shared Prisma client for the whole server.
// Prisma opens a pool of database connections; creating many clients would
// waste them, so every file imports this single instance.
import { PrismaClient } from '@prisma/client'

// Online (Vercel + Neon) the app connects through a connection "pooler"
// (its address contains "-pooler"). Prisma must be told, with pgbouncer=true.
function databaseUrl() {
  const url = process.env.DATABASE_URL
  if (url && url.includes('-pooler') && !url.includes('pgbouncer=')) return `${url}${url.includes('?') ? '&' : '?'}pgbouncer=true`
  return url
}

export const prisma = new PrismaClient({
  datasourceUrl: databaseUrl(),
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
})
