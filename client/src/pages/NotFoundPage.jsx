import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-[13px] text-accent">404 Not Found</p>
      <h1 className="mt-3 text-3xl font-semibold text-ink">This page does not exist.</h1>
      <p className="mt-3 text-ink-2">A 404 is a status code: the server understood the request but found nothing at that address.</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-ink px-4 py-2.5 font-extrabold text-surface">
        Go home
      </Link>
    </div>
  )
}
