import { Link } from 'react-router'
import { useTitle } from '../lib/hooks.js'

export default function NotFoundPage() {
  useTitle('Page not found')
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-[13px] text-accent-soft">404 Not Found</p>
      <h1 className="mt-3 text-[30px] font-extrabold tracking-[-0.02em] text-ink">This page does not exist.</h1>
      <p className="mt-3 text-ink-2">A 404 is a status code: the server understood the request but found nothing at that address.</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-ink px-4 py-2.5 font-extrabold text-surface">
        Go home
      </Link>
    </div>
  )
}
