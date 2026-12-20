// Small pieces shared by the Shopco pages.

// The top of every Shopco page: title, one line of context, and actions.
export function PageHeader({ title, sub, actions }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[24px] font-extrabold tracking-[-0.01em] text-ink">{title}</h1>
        {sub && <p className="text-[13px] text-mute">{sub}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

// A round avatar with someone's initials.
export function Avatar({ person, size = 'size-9' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full text-[11px] font-extrabold text-white ${size}`} style={{ background: person.hue }} aria-hidden="true">
      {person.initials}
    </span>
  )
}

// Order status as a small pill. Colour only where it means something.
const STATUS_STYLE = {
  Pending: 'border-warn/40 bg-warn/10 text-warn',
  Paid: 'border-ink/25 bg-surface-3 text-ink',
  Shipped: 'border-ok/40 bg-ok/10 text-ok',
  Refunded: 'border-bad/40 bg-bad/10 text-bad',
}
export function StatusPill({ status }) {
  return <span className={`inline-block rounded-full border px-2 py-px text-[11px] font-semibold ${STATUS_STYLE[status]}`}>{status}</span>
}

export const money = (n) => `$${n.toLocaleString('en-US')}`

// A framed section of a page with a heading.
export function Section({ title, aside, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-4 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-extrabold text-ink">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
