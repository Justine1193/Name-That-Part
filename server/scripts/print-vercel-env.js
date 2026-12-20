// print-vercel-env.js — shows the two database variables to paste into Vercel,
// made from the address saved in server/.env by `npm run db:connect`.
// Run:  npm run db:vercel     (it contains your password: don't share it)
import 'dotenv/config'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') })
const session = process.env.DATABASE_URL
if (!session || !session.includes('pooler.supabase.com')) {
  console.error('\n✗ server/.env has no Supabase pooler address. Run npm run db:connect first.\n')
  process.exit(1)
}
// Same address, but port 6543 = the "Transaction pooler" (best for Vercel's functions).
const transaction = session.replace(/:5432\//, ':6543/')

console.log('\nAdd these 2 variables in Vercel (Settings → Environment Variables).')
console.log('Copy each NAME and VALUE exactly. Keep them secret: they contain your password.\n')
console.log('NAME:  DATABASE_URL')
console.log(`VALUE: ${transaction}\n`)
console.log('NAME:  DATABASE_URL_UNPOOLED')
console.log(`VALUE: ${session}\n`)
