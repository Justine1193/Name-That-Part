// index.js — the starting point: load settings, build the app, start listening.
import 'dotenv/config' // copies values from .env into process.env
import { createApp } from './app.js'
import { prisma } from './db.js'

if (!process.env.DATABASE_URL && !process.env.POSTGRES_PRISMA_URL) {
  console.error('✗ DATABASE_URL is missing. Copy server/.env.example to server/.env and fill it in.')
  process.exit(1)
}

const port = Number(process.env.PORT ?? 4000)
const app = createApp()

const server = app.listen(port, () => {
  console.log(`✓ API ready at http://localhost:${port}/api  (try /api/health)`)
})

// Close the database connections cleanly when the server stops (Ctrl+C).
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect()
      process.exit(0)
    })
  })
}
