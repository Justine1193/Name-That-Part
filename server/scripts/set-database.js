// set-database.js — saves your Supabase address into server/.env for you.
// Run from the project folder:  npm run db:connect
// It asks for the address and the password (the password is hidden as you type)
// and writes DATABASE_URL into server/.env. Nothing is sent anywhere.
import { existsSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import readline from 'node:readline'

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envFile = path.join(dir, '.env')

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => rl.question(question, (answer) => (rl.close(), resolve(answer.trim()))))
}

// Like ask(), but shows * instead of the letters you type.
function askHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question)
    let value = ''
    process.stdin.setRawMode?.(true)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\u0003') process.exit(1) // Ctrl+C
        if (ch === '\r' || ch === '\n') {
          process.stdin.setRawMode?.(false)
          process.stdin.pause()
          process.stdin.off('data', onData)
          process.stdout.write('\n')
          return resolve(value)
        }
        if (ch === '\u0008' || ch === '\u007f') {
          if (value) {
            value = value.slice(0, -1)
            process.stdout.write('\b \b')
          }
        } else {
          value += ch
          process.stdout.write('*')
        }
      }
    }
    process.stdin.on('data', onData)
  })
}

console.log('\nConnect this app to your Supabase database.')
console.log('In Supabase: click "Connect" → "Connection String" → Method: "Session pooler" → copy the address.\n')

let url = (await ask('1) Paste the address here and press Enter:\n> ')).replace(/^["']|["']$/g, '')
if (!url.startsWith('postgres')) {
  console.error('\n✗ That does not look like a database address. It should start with postgresql://')
  process.exit(1)
}
if (url.includes(':6543')) console.log('\n⚠ This is the Transaction pooler (port 6543). Use the Session pooler (port 5432) instead.')
if (/@db\.[a-z0-9]+\.supabase\.co/.test(url)) console.log('\n⚠ This is the Direct connection. It often fails on home internet; the Session pooler is safer.')

// Supabase shows the password slot as [YOUR-PASSWORD] or [YOUR-DATABASE-PASSWORD]
const slot = url.match(/\[YOUR-[A-Z-]*PASSWORD\]/)?.[0]
if (slot) {
  const password = await askHidden('\n2) Type your Supabase database password and press Enter (it shows as *):\n> ')
  if (!password) {
    console.error('\n✗ No password typed. Run npm run db:connect again.')
    process.exit(1)
  }
  url = url.replace(slot, encodeURIComponent(password))
}

if (!existsSync(envFile)) copyFileSync(path.join(dir, '.env.example'), envFile)
const text = readFileSync(envFile, 'utf8')
const line = `DATABASE_URL="${url}"`
writeFileSync(envFile, /^DATABASE_URL=.*$/m.test(text) ? text.replace(/^DATABASE_URL=.*$/m, line) : `${line}\n${text}`)

console.log('\n✓ Saved in server/.env')
console.log('  Next, run:  npm run setup\n')
