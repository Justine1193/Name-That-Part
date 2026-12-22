// /api/categories — the six categories, each with how many boards and parts it has.
import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../db.js'
import { HttpError } from '../lib/errors.js'
import { parse, slugSchema } from '../lib/validate.js'

export const categoriesRouter = Router()

categoriesRouter.get('/', async (req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { boards: { select: { _count: { select: { parts: true } } } } }, // SQL COUNT(*) of each board's parts
  })

  res.set('Cache-Control', 'public, max-age=60')
  res.json({
    data: categories.map(({ boards, ...c }) => ({
      ...c,
      boardCount: boards.length,
      partCount: boards.reduce((sum, b) => sum + b._count.parts, 0),
    })),
  })
})

// GET /api/categories/ui — one whole layer: the category and ALL its boards,
// each with every part, variant and flow. The layer screens use this to know
// the name of anything you hover.
categoriesRouter.get('/:slug', async (req, res) => {
  const { slug } = parse(z.object({ slug: slugSchema }), req.params, 'URL')
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      boards: {
        orderBy: { sortOrder: 'asc' },
        include: {
          parts: { orderBy: { sortOrder: 'asc' } },
          variants: { orderBy: { sortOrder: 'asc' } },
          flows: true,
        },
      },
    },
  })
  if (!category) throw new HttpError(404, 'category_not_found', `No category called "${slug}"`)
  res.set('Cache-Control', 'public, max-age=30')
  res.json({ data: category })
})
