// ─────────────────────────────────────────────────────────────────────────────
// vercel-build.js — what Vercel runs to build the site (see vercel.json).
//
//  1. prisma generate   builds the database client
//  2. migrate + seed    makes the online database match schema.prisma and
//                       seed-data/ (safe to repeat on every deploy)
//  3. extension zip     packs the browser extension for the /extension page
//  4. vite build        builds the website into client/dist
//
// Migrations need a DIRECT (not pooled) database address: DATABASE_URL_UNPOOLED,
// DIRECT_URL or POSTGRES_URL_NON_POOLING. The app itself uses the pooled one.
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

// Supabase (through Vercel) names its variables POSTGRES_*; Neon and manual
// setups use DATABASE_URL*. Either works.
const runtimeUrl = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL
if (runtimeUrl) {
  const direct = process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL || process.env.POSTGRES_URL_NON_POOLING || runtimeUrl
  const env = { ...process.env, DATABASE_URL: direct }
  run('Apply database migrations', 'npx', ['prisma', 'migrate', 'deploy'], { cwd: server, env })
  run('Seed boards and terms', 'node', ['prisma/seed.js'], { cwd: server, env })
} else {
  console.warn('\n⚠ No database is connected (DATABASE_URL / POSTGRES_PRISMA_URL not set), so the database was not updated. Connect a database in Vercel and redeploy.')
}

run('Pack the browser extension', 'node', ['extension/scripts/build.js'], { cwd: root })
run('Build the website', 'npm', ['run', 'build', '-w', 'client'], { cwd: root })
