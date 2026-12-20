// ─────────────────────────────────────────────────────────────────────────────
// errors.js — one consistent error shape for the whole API:
//
//   { "error": { "code": "board_not_found", "message": "...", "requestId": "..." } }
//
// Route code throws an HttpError; the errorHandler (registered last in app.js)
// catches it and turns it into JSON. Express 5 also catches errors thrown
// inside async route handlers automatically.
// ─────────────────────────────────────────────────────────────────────────────

export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

// Runs when no route matched the URL.
export function notFound(req, res, next) {
  next(new HttpError(404, 'route_not_found', `No API route for ${req.method} ${req.originalUrl.split('?')[0]}`))
}

// Express knows this is an error handler because it has 4 arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const isKnown = err instanceof HttpError
  const status = isKnown ? err.status : 500

  // Unexpected errors are logged in full; known ones (404, 400) are normal.
  if (!isKnown) console.error(`[${req.id}]`, err)

  const body = {
    error: {
      code: isKnown ? err.code : 'internal_error',
      message: isKnown ? err.message : 'Something went wrong on the server.',
      requestId: req.id,
    },
  }
  if (isKnown && err.details) body.error.details = err.details
  // Show the real error message only while developing, never in production.
  if (!isKnown && process.env.NODE_ENV === 'development') body.error.debug = err.message

  res.status(status).json(body)
}
