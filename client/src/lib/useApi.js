// ─────────────────────────────────────────────────────────────────────────────
// useApi — a small React hook that loads data and tracks loading/error.
//
//   const { data, error, loading, reload } = useApi(() => api.board(slug), ['board', slug])
//
// The `key` array names the request. Results are kept in a memory cache, so
// going back to a page shows its data instantly.
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react'

const cache = new Map()

export function useApi(loader, key) {
  const cacheKey = JSON.stringify(key)
  const [state, setState] = useState(() =>
    cache.has(cacheKey) ? { data: cache.get(cacheKey), error: null, loading: false } : { data: null, error: null, loading: true },
  )
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    if (cache.has(cacheKey) && attempt === 0) {
      setState({ data: cache.get(cacheKey), error: null, loading: false })
      return () => controller.abort()
    }
    setState((s) => ({ data: s.data, error: null, loading: true }))
    loader({ signal: controller.signal })
      .then((data) => {
        cache.set(cacheKey, data)
        setState({ data, error: null, loading: false })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false })
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, attempt])

  const reload = useCallback(() => {
    cache.delete(cacheKey)
    setAttempt((n) => n + 1)
  }, [cacheKey])

  return { ...state, reload }
}
