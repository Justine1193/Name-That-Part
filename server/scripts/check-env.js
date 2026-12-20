// check-env.js — runs before `npm run setup` so a missing or unfinished
// server/.env gives a clear message instead of a Prisma error.
import { existsSync, copyFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envFile = path.join(dir, '.env')

if (!existsSync(envFile)) {
  copyFileSync(path.join(dir, '.env.example'), envFile)
  console.error('\n✗ server/.env was missing, so I created it from .env.example.')
  console.error('  Open server/.env, set DATABASE_URL to your PostgreSQL user and password, then run: npm run setup\n')
  process.exit(1)
}

const text = readFileSync(envFile, 'utf8')
const url = text.match(/^DATABASE_URL\s*=\s*"?([^"\r\n]*)"?/m)?.[1]
if (!url) {
  console.error('\n✗ server/.env has no DATABASE_URL line. Copy it from server/.env.example.\n')
  process.exit(1)
}
if (url.includes('YOUR_PASSWORD')) {
  console.error('\n✗ server/.env still says YOUR_PASSWORD.')
  console.error('  Replace it with the password you chose when you installed PostgreSQL, then run: npm run setup\n')
  process.exit(1)
}
console.log('✓ server/.env found')
