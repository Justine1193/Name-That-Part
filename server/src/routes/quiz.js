// /api/quiz?board=slider&limit=10 — quiz questions generated from parts.
// Without ?board you get a mixed quiz across all boards.
import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { HttpError } from '../lib/errors.js'
import { parse, slugSchema } from '../lib/validate.js'
import { buildQuestions } from '../lib/quiz.js'

export const quizRouter = Router()

const quizQuery = z.object({
  board: slugSchema.optional(),
  category: slugSchema.optional(),
  // Query strings are always text, so coerce "10" → 10 before checking.
  limit: z.coerce.number().int().min(1).max(30).default(10),
})

quizRouter.get('/', async (req, res) => {
  const { board: boardSlug, category, limit } = parse(quizQuery, req.query)

  const allParts = await prisma.part.findMany({
    include: { board: { select: { slug: true, title: true, categoryId: true, category: { select: { slug: true, name: true } } } } },
  })

  let target = allParts
  let board = null
  if (boardSlug) {
    target = allParts.filter((p) => p.board.slug === boardSlug)
    if (target.length === 0) throw new HttpError(404, 'board_not_found', `No board called "${boardSlug}"`)
    board = { slug: boardSlug, title: target[0].board.title }
  } else if (category) {
    target = allParts.filter((p) => p.board.category.slug === category)
    if (target.length === 0) throw new HttpError(404, 'category_not_found', `No category called "${category}"`)
  }

  const questions = buildQuestions(target, allParts, limit)
  res.set('Cache-Control', 'no-store') // new random questions every time
  res.json({ data: { board, category: category ?? null, questions } })
})
