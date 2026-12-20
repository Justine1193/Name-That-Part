// ─────────────────────────────────────────────────────────────────────────────
// quiz.js — builds quiz questions from parts. Nothing is stored: every
// question is generated from the parts table, so new boards get quizzes free.
//
// Three kinds of question:
//   term        "Which term matches this definition?"
//   definition  "What does <term> mean?"
//   precise     "Which instruction is more precise?" (vague vs precise)
// ─────────────────────────────────────────────────────────────────────────────

export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Pick `count` wrong answers, preferring parts from the same board (harder),
// then the same category, then anything.
function pickDistractors(part, pool, count, field) {
  const seen = new Set([part[field]])
  const ordered = [
    ...shuffle(pool.filter((p) => p.boardId === part.boardId)),
    ...shuffle(pool.filter((p) => p.boardId !== part.boardId && p.board.categoryId === part.board.categoryId)),
    ...shuffle(pool.filter((p) => p.board.categoryId !== part.board.categoryId)),
  ]
  const picked = []
  for (const p of ordered) {
    if (picked.length === count) break
    if (seen.has(p[field])) continue
    seen.add(p[field])
    picked.push(p[field])
  }
  return picked
}

function makeChoices(correct, wrong) {
  const choices = shuffle([correct, ...wrong])
  return { choices, answerIndex: choices.indexOf(correct) }
}

export function buildQuestions(targetParts, allParts, limit) {
  const kinds = ['term', 'precise', 'definition']
  return shuffle(targetParts)
    .slice(0, limit)
    .map((part, i) => {
      const kind = kinds[i % kinds.length]
      const base = {
        id: `${part.board.slug}:${part.key}:${kind}`,
        kind,
        partKey: part.key,
        term: part.term,
        board: { slug: part.board.slug, title: part.board.title, category: part.board.category?.slug },
        explanation: part.definition,
        tellYourAgent: part.tellYourAgent,
      }
      if (kind === 'term') {
        return { ...base, prompt: `Which term matches: “${part.definition}”`, ...makeChoices(part.term, pickDistractors(part, allParts, 3, 'term')) }
      }
      if (kind === 'definition') {
        return { ...base, prompt: `What does “${part.term}” mean?`, ...makeChoices(part.definition, pickDistractors(part, allParts, 3, 'definition')) }
      }
      return {
        ...base,
        prompt: `You want to change the ${part.term.toLowerCase()}. Which instruction will get you exactly what you want?`,
        ...makeChoices(part.preciseExample, [part.vagueExample]),
      }
    })
}
