// Shared loading and error states for pages.
export function LoadingBlock({ label = 'Loading…', height = 'h-64' }) {
  return (
    <div className={`blueprint relative grid ${height} place-items-center overflow-hidden rounded-xl border border-line`} role="status">
      <div className="shimmer absolute inset-0" aria-hidden="true" />
      <p className="font-mono text-[12px] text-mute">{label}</p>
    </div>
  )
}

export function ErrorBlock({ error, onRetry }) {
  const offline = error?.code === 'network_error'
  return (
    <div className="rounded-xl border border-bad/40 bg-bad/5 p-5" role="alert">
      <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-bad">{error?.status ? `Error ${error.status}` : 'Error'}</p>
      <p className="mt-1 text-[15px] text-paper">{error?.message ?? 'Something went wrong.'}</p>
      {offline && (
        <p className="mt-2 text-[14px] text-soft">
          Start everything with <code className="rounded bg-ink-800 px-1.5 py-0.5 font-mono text-[13px]">npm run dev</code> in the project folder, and check that PostgreSQL is running.
        </p>
      )}
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 rounded-lg border border-line-strong px-3 py-1.5 text-[13px] text-soft hover:text-paper">
          Try again
        </button>
      )}
    </div>
  )
}
