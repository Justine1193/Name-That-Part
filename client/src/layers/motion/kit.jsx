// Shared pieces of the Motion view: a panel per board, a tile per part, and
// a replay timer for effects that only run once.
import { useEffect, useState } from 'react'

export const EASE = [0.22, 1, 0.36, 1]

// One effect. The tile itself is the part (data-part), so pointing anywhere
// on it names the effect; the hint only says how to trigger it.
export function Tile({ part, hint, children, className = '', ...rest }) {
  return (
    <div data-part={part} className={`relative flex min-h-[170px] flex-col overflow-hidden rounded-lg border border-line bg-surface-2 ${className}`} {...rest}>
      <div className="grid flex-1 place-items-center p-4">{children}</div>
      {hint && <span className="pointer-events-none absolute bottom-2 left-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-mute">{hint}</span>}
    </div>
  )
}

export function Panel({ slug, title, description, children }) {
  return (
    <section id={`m-${slug}`} aria-labelledby={`h-${slug}`} className="scroll-mt-28 rounded-xl border-2 border-ink bg-surface p-4 sm:p-6">
      <h2 id={`h-${slug}`} className="text-[20px] font-extrabold tracking-[-0.01em] text-ink">{title}</h2>
      <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-ink-2">{description}</p>
      <div data-board={slug} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  )
}

// Counts up every `ms`, so a one-time effect keyed on it plays again.
export function useReplay(ms) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return n
}

export const SmallButton = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="rounded-full border-2 border-ink px-3 py-1 text-[13px] font-extrabold text-ink hover:bg-ink hover:text-surface">{children}</button>
)
