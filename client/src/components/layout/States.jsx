// Shared loading and error states for pages.
export function LoadingBlock({ label = 'Loading…', height = 'h-64' }) {
  return (
    <div className={`blueprint relative grid ${height} place-items-center overflow-hidden rounded-xl border border-line`} role="status">
      <div className="sweep absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-transparent via-white to-transparent" aria-hidden="true" />
      <p className="font-mono text-[13px] text-mute">{label}</p>
    </div>
  )
}

export function ErrorBlock({ error, onRetry }) {
  const offline = error?.code === 'network_error'
  return (
    <div className="rounded-xl border border-bad/40 bg-bad/5 p-5" role="alert">
      <p className="text-[13px] font-extrabold text-bad">{error?.status ? `Error ${error.status}` : 'Error'}</p>
      <p className="mt-1 text-[15px] text-ink">{error?.message ?? 'Something went wrong.'}</p>
      {offline && (
        <p className="mt-2 text-[15px] text-ink-2">
          Start everything with <code className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[13px]">npm run dev</code> in the project folder, and check that PostgreSQL is running.
        </p>
      )}
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 rounded-lg border border-line-strong px-3 py-1.5 text-[13px] text-ink-2 hover:text-ink">
          Try again
        </button>
      )}
    </div>
  )
}
