// Checks the seed data without touching the database.
// Run:  npm run check-seed -w server
import { categories, boards } from '../seed-data/index.js'
import { validateSeed } from './validate-seed.js'

const problems = validateSeed(categories, boards)
if (problems.length) {
  console.error(`✗ ${problems.length} problem(s):`)
  for (const p of problems) console.error('  • ' + p)
  process.exit(1)
}
const parts = boards.reduce((n, b) => n + b.parts.length, 0)
console.log(`✓ Seed data looks good: ${boards.length} boards, ${parts} parts.`)
