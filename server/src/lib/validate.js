// validate.js — checks incoming query strings and URL params with zod.
// If something is wrong, it throws a 400 Bad Request with a clear message,
// so route code only ever sees clean, correctly typed values.
import { z } from 'zod'
import { HttpError } from './errors.js'

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be lowercase words joined by dashes, like "text-input"')

export function parse(schema, input, where = 'query') {
  const result = schema.safeParse(input)
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || where,
      message: issue.message,
    }))
    const first = details[0]
    throw new HttpError(400, 'invalid_request', `Invalid ${where}: ${first.field} ${first.message}`, details)
  }
  return result.data
}
