// ─────────────────────────────────────────────────────────────────────────────
// seed.js — fills the database with every category and board.
//
// Run:  npm run db:seed   (from the project root)
//
// It is safe to run again and again: each board is deleted and re-created
// from the data files, so the database always matches seed-data/.
// The content itself lives in ../seed-data/*.js. This file only copies it in.
// ─────────────────────────────────────────────────────────────────────────────
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { categories, boards } from '../seed-data/index.js'
import { validateSeed } from './validate-seed.js'

const prisma = new PrismaClient()

// Turns the short names used in seed files (agent, vague, precise, measure)
// into the column names used in the database.
function toBoardData(board, categoryId, sortOrder) {
  return {
    slug: board.slug,
    title: board.title,
    description: board.description,
    boardType: board.type,
    difficulty: board.difficulty ?? 'beginner',
    isFeatured: Boolean(board.featured),
    sortOrder,
    example: board.example ?? undefined,
    category: { connect: { id: categoryId } },
    parts: {
      create: board.parts.map((part, i) => ({
        key: part.key,
        term: part.term,
        definition: part.definition,
        tellYourAgent: part.agent,
        vagueExample: part.vague,
        preciseExample: part.precise,
        x: part.x ?? 50, // optional: old fallback position, not needed by the layer screens
        y: part.y ?? 50,
        measurementLabel: part.measure ?? null,
        sortOrder: i,
      })),
    },
    variants: {
      create: (board.variants ?? []).map((variant, i) => ({
        name: variant.name,
        stateKey: variant.key,
        description: variant.description ?? '',
        sortOrder: i,
      })),
    },
    flows: {
      create: (board.flows ?? []).map((flow) => ({ title: flow.title, steps: flow.steps })),
    },
  }
}

async function main() {
  // 1. Check the data first so mistakes give friendly messages.
  const problems = validateSeed(categories, boards)
  if (problems.length > 0) {
    console.error(`\n✗ Seed data has ${problems.length} problem(s):\n`)
    for (const p of problems) console.error('  • ' + p)
    console.error('\nFix these in server/seed-data/ and run the seed again.\n')
    process.exit(1)
  }

  // 2. Categories: "upsert" = update it if it exists, otherwise create it.
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: i },
      create: { slug: c.slug, name: c.name, description: c.description, sortOrder: i },
    })
  }
  const categoryIds = Object.fromEntries((await prisma.category.findMany()).map((c) => [c.slug, c.id]))

  // 3. Boards: delete the old copy (its parts/variants/flows go with it thanks
  //    to onDelete: Cascade) and create it fresh, inside one transaction.
  const orderInCategory = {}
  for (const board of boards) {
    const order = (orderInCategory[board.category] = (orderInCategory[board.category] ?? -1) + 1)
    await prisma.$transaction([
      prisma.board.deleteMany({ where: { slug: board.slug } }),
      prisma.board.create({ data: toBoardData(board, categoryIds[board.category], order) }),
    ])
    console.log(`  ✓ ${board.category.padEnd(9)} ${board.slug}`)
  }

  // 4. Remove boards that were deleted from the seed files.
  const removed = await prisma.board.deleteMany({ where: { slug: { notIn: boards.map((b) => b.slug) } } })
  // 5. Remove categories (lines) that were deleted from the seed files.
  const oldLines = await prisma.category.deleteMany({ where: { slug: { notIn: categories.map((c) => c.slug) } } })
  if (oldLines.count) console.log(`  (removed ${oldLines.count} old categor${oldLines.count === 1 ? 'y' : 'ies'})`)
  const partCount = boards.reduce((n, b) => n + b.parts.length, 0)
  console.log(`\n✓ Seeded ${categories.length} categories, ${boards.length} boards, ${partCount} parts.`)
  if (removed.count) console.log(`  (removed ${removed.count} old board(s))`)
}

main()
  .catch((error) => {
    console.error('\n✗ Seeding failed:', error.message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
