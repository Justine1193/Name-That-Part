// ─────────────────────────────────────────────────────────────────────────────
// /api/boards — the list of boards and one full board.
//
// A "route" matches a method + path and runs a handler. A router groups
// related routes; app.js mounts this router at /api/boards.
// ─────────────────────────────────────────────────────────────────────────────
import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { HttpError } from '../lib/errors.js'
import { parse, slugSchema } from '../lib/validate.js'

export const boardsRouter = Router()

const listQuery = z.object({
  search: z.string().trim().max(100, 'must be 100 characters or fewer').optional(),
  category: slugSchema.optional(),
  type: z.enum(['ui', 'api', 'backend', 'database', 'hosting']).optional(),
})

// GET /api/boards?search=thumb&category=ui
boardsRouter.get('/', async (req, res) => {
  const { search, category, type } = parse(listQuery, req.query)

  // Build the WHERE clause step by step. Prisma turns it into SQL for us.
  const where = {}
  if (category) where.category = { slug: category }
  if (type) where.boardType = type
  if (search) {
    const contains = { contains: search, mode: 'insensitive' } // case-insensitive LIKE
    where.OR = [
      { title: contains },
      { description: contains },
      { parts: { some: { term: contains } } }, // match boards that have a part with this term
    ]
  }

  const boards = await prisma.board.findMany({
    where,
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: {
      category: { select: { slug: true, name: true } },
      // Just enough to draw the mini preview on library cards.
      parts: { select: { key: true, term: true, x: true, y: true }, orderBy: { sortOrder: 'asc' } },
      variants: { select: { stateKey: true, name: true }, orderBy: { sortOrder: 'asc' } },
    },
  })

  res.set('Cache-Control', 'public, max-age=30')
  res.json({ data: boards, meta: { count: boards.length, search: search ?? null, category: category ?? null } })
})

// GET /api/boards/slider
boardsRouter.get('/:slug', async (req, res) => {
  const { slug } = parse(z.object({ slug: slugSchema }), req.params, 'URL')

  const board = await prisma.board.findUnique({
    where: { slug },
    include: {
      category: { select: { slug: true, name: true } },
      parts: { orderBy: { sortOrder: 'asc' } },
      variants: { orderBy: { sortOrder: 'asc' } },
      flows: true,
    },
  })
  if (!board) throw new HttpError(404, 'board_not_found', `No board called "${slug}"`)

  res.set('Cache-Control', 'public, max-age=30')
  res.json({ data: board })
})
