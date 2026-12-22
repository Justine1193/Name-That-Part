// /api/terms — every name on the site in one small answer, for the search box:
// each layer's boards, and each board's parts with their name and meaning.
// (No instructions or examples: those load with the layer itself.)
import { Router } from 'express'
import { prisma } from '../db.js'

export const termsRouter = Router()

termsRouter.get('/', async (req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    select: {
      slug: true,
      boards: {
        orderBy: { sortOrder: 'asc' }, // same order as /api/categories/:slug, so stop codes match
        select: {
          slug: true,
          title: true,
          description: true,
          parts: { orderBy: { sortOrder: 'asc' }, select: { key: true, term: true, definition: true } },
        },
      },
    },
  })
  res.set('Cache-Control', 'public, max-age=300')
  res.json({ data: categories })
})
