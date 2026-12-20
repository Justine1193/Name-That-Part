// ─────────────────────────────────────────────────────────────────────────────
// vercel-build.js — what Vercel runs to build the site (see vercel.json).
//
//  1. prisma generate   builds the database client
//  2. migrate + seed    makes the online database match schema.prisma and
//                       seed-data/ (safe to repeat on every deploy)
//  3. vite build        builds the website into client/dist
//
// Migrations use the DIRECT database address (Neon calls it
// DATABASE_URL_UNPOOLED); the app itself uses the pooled DATABASE_URL.
// ─────────────────────────────────────────────────────────────────────────────
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = path.join(root, 'server')

function run(label, command, args, options = {}) {
  console.log(`\n▶ ${label}`)
  const result = spawnSync(command, args, { stdio: 'inherit', shell: true, ...options })
  if (result.status !== 0) {
    console.error(`\n✗ ${label} failed`)
    process.exit(result.status ?? 1)
  }
}

run('Generate Prisma client', 'npx', ['prisma', 'generate'], { cwd: server })

if (process.env.DATABASE_URL) {
  const direct = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL
  const env = { ...process.env, DATABASE_URL: direct }
  run('Apply database migrations', 'npx', ['prisma', 'migrate', 'deploy'], { cwd: server, env })
  run('Seed boards and terms', 'node', ['prisma/seed.js'], { cwd: server, env })
} else {
  console.warn('\n⚠ DATABASE_URL is not set, so the database was not updated. Connect a database in Vercel and redeploy.')
}

run('Build the website', 'npm', ['run', 'build', '-w', 'client'], { cwd: root })
