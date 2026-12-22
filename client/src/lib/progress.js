// ─────────────────────────────────────────────────────────────────────────────
// progress.js — the names you found and your quiz scores, saved in the
// browser with localStorage. No account needed; it stays on this device.
//
// useProgress() lets any component read progress and re-render when it
// changes (even if it changes in another browser tab).
// ─────────────────────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'

const KEY = 'name-that-part:progress:v1'
const EMPTY = { bookmarks: [], learned: [], visited: [], quiz: {}, found: {} }

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY // private mode or broken JSON: start fresh
  }
}

let current = read()
const listeners = new Set()

function write(next) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full or blocked: keep it in memory for this visit */
  }
  listeners.forEach((fn) => fn())
}

// Another tab changed it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY) {
      current = read()
      listeners.forEach((fn) => fn())
    }
  })
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useProgress() {
  return useSyncExternalStore(subscribe, () => current, () => EMPTY)
}

const toggleIn = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

export const progress = {
  toggleBookmark: (slug) => write({ ...current, bookmarks: toggleIn(current.bookmarks, slug) }),
  toggleLearned: (slug) => write({ ...current, learned: toggleIn(current.learned, slug) }),
  markVisited: (slug) => {
    if (current.visited.includes(slug)) return
    write({ ...current, visited: [...current.visited, slug] })
  },
  // A name you pointed at (or found in the game): addFound('ui', 'slider:thumb')
  addFound: (category, id) => {
    const list = current.found[category] ?? []
    if (list.includes(id)) return
    write({ ...current, found: { ...current.found, [category]: [...list, id] } })
  },
  // id is a board slug, "category:ui", "mixed" or "find:frontend" (the game)
  saveQuiz: (id, score, total) => {
    const before = current.quiz[id]
    const best = before && before.best / before.total >= score / total ? before : { best: score, total }
    write({
      ...current,
      quiz: { ...current.quiz, [id]: { ...best, last: score, lastTotal: total, attempts: (before?.attempts ?? 0) + 1, at: new Date().toISOString() } },
    })
  },
  reset: () => write(EMPTY),
}
