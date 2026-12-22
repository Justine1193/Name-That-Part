// ─────────────────────────────────────────────────────────────────────────────
// api.js — the ONLY place in the frontend that talks to the server.
//
// Every page calls these functions instead of using fetch() directly, so the
// base URL, error handling and response shape live in one spot.
// The server always answers { data: ... } on success and
// { error: { code, message } } on failure.
// ─────────────────────────────────────────────────────────────────────────────

const BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function request(path, { signal } = {}) {
  let response
  try {
    response = await fetch(BASE + path, { headers: { Accept: 'application/json' }, signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    // fetch only throws when the server could not be reached at all.
    throw new ApiError('Cannot reach the API server. Is it running? (npm run dev)', 0, 'network_error')
  }
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(body?.error?.message ?? `Request failed (${response.status})`, response.status, body?.error?.code)
  }
  return body.data
}

// Turns { search: 'thumb', category: '' } into "?search=thumb" (skips empty values).
function query(params) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  const text = qs.toString()
  return text ? `?${text}` : ''
}

export const api = {
  categories: (opts) => request('/api/categories', opts),
  // one whole layer: the category with all its boards and their parts
  layer: (slug, opts) => request(`/api/categories/${encodeURIComponent(slug)}`, opts),
  // every name on the site, for the search: boards with their parts
  terms: (opts) => request('/api/terms', opts),
  boards: ({ search, category } = {}, opts) => request(`/api/boards${query({ search, category })}`, opts),
  board: (slug, opts) => request(`/api/boards/${encodeURIComponent(slug)}`, opts),
  quiz: ({ board, category, limit } = {}, opts) => request(`/api/quiz${query({ board, category, limit })}`, opts),
  health: (opts) => request('/api/health', opts),
}
