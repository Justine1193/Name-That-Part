// ─────────────────────────────────────────────────────────────────────────────
// validate-seed.js — checks the seed data BEFORE it touches the database.
//
// If you add a board and make a typo (missing definition, duplicate key,
// hotspot at x: 140), this prints a clear message instead of a confusing
// database error. Run it alone with:  npm run check-seed -w server
// ─────────────────────────────────────────────────────────────────────────────

const BOARD_TYPES = ['ui', 'api', 'backend', 'database', 'hosting']
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced']
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/ // lowercase words joined by dashes
const KEY = /^[a-z0-9_]+$/ // lowercase words joined by underscores

export function validateSeed(categories, boards) {
  const problems = []
  const categorySlugs = new Set(categories.map((c) => c.slug))
  const boardSlugs = new Set()

  for (const board of boards) {
    const where = `Board "${board.slug ?? board.title ?? '?'}"`
    const need = (field, value) => {
      if (value === undefined || value === null || value === '') problems.push(`${where}: missing "${field}"`)
    }

    need('slug', board.slug)
    need('title', board.title)
    need('description', board.description)
    if (board.slug && !SLUG.test(board.slug)) problems.push(`${where}: slug must look like "text-input" (lowercase, dashes)`)
    if (boardSlugs.has(board.slug)) problems.push(`${where}: slug is used twice`)
    boardSlugs.add(board.slug)
    if (!categorySlugs.has(board.category)) problems.push(`${where}: unknown category "${board.category}"`)
    if (!BOARD_TYPES.includes(board.type)) problems.push(`${where}: type must be one of ${BOARD_TYPES.join(', ')}`)
    if (board.difficulty && !DIFFICULTIES.includes(board.difficulty)) problems.push(`${where}: difficulty must be one of ${DIFFICULTIES.join(', ')}`)
    if (board.type !== 'ui' && !board.example) problems.push(`${where}: ${board.type} boards need an "example" object`)

    if (!Array.isArray(board.parts) || board.parts.length === 0) {
      problems.push(`${where}: needs at least one part`)
      continue
    }
    const partKeys = new Set()
    for (const part of board.parts) {
      const pw = `${where} → part "${part.key ?? part.term ?? '?'}"`
      for (const field of ['key', 'term', 'definition', 'agent', 'vague', 'precise']) {
        if (!part[field]) problems.push(`${pw}: missing "${field}"`)
      }
      if (part.key && !KEY.test(part.key)) problems.push(`${pw}: key must look like "hit_area" (lowercase, underscores)`)
      if (partKeys.has(part.key)) problems.push(`${pw}: key is used twice on this board`)
      partKeys.add(part.key)
      for (const axis of ['x', 'y']) {
        const n = part[axis]
        if (n !== undefined && (typeof n !== 'number' || n < 0 || n > 100)) problems.push(`${pw}: ${axis} must be a number from 0 to 100 (a percentage)`)
      }
    }

    const variantKeys = new Set()
    for (const variant of board.variants ?? []) {
      if (!variant.key || !variant.name) problems.push(`${where}: every variant needs "key" and "name"`)
      if (variantKeys.has(variant.key)) problems.push(`${where}: variant key "${variant.key}" is used twice`)
      variantKeys.add(variant.key)
    }

    for (const flow of board.flows ?? []) {
      if (!flow.title || !Array.isArray(flow.steps) || flow.steps.length < 2) {
        problems.push(`${where}: every flow needs a "title" and at least 2 "steps"`)
      }
    }
  }
  return problems
}
