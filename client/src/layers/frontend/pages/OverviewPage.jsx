// Overview: what needs the shop owner today, the latest orders, and products
// that ran out. Every button does something: jump to a page, restock, undo.
import { PlainButton } from '../controls.jsx'
import { Avatar, PageHeader, Section, StatusPill, money } from './shared.jsx'

export default function OverviewPage({ products, orders, onNavigate, onRestock, showToast }) {
  const pending = orders.filter((o) => o.status === 'Pending')
  const paid = orders.filter((o) => o.status === 'Paid')
  const outOfStock = products.filter((p) => !p.inStock && p.status !== 'archived')

  const todo = [
    { text: `Pack and ship ${paid.length} paid orders`, action: 'Open orders', go: 'Orders', done: paid.length === 0 },
    { text: `Confirm payment on ${pending.length} pending orders`, action: 'Open orders', go: 'Orders', done: pending.length === 0 },
    { text: `Restock ${outOfStock.length} products that sold out`, action: 'See products', go: 'Products', done: outOfStock.length === 0 },
  ]

  return (
    <>
      <PageHeader
        title="Overview"
        sub="Sunday, 20 December"
        actions={<PlainButton onClick={() => showToast({ kind: 'info', message: 'Your store front opens in a new tab (just for show).' })}>View store</PlainButton>}
      />

      <Section title="Needs you today" className="mb-5">
        <ul className="divide-y divide-line">
          {todo.map((t) => (
            <li key={t.text} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
              <span className={`flex items-center gap-3 text-[15px] ${t.done ? 'text-mute line-through' : 'text-ink'}`}>
                <span className={`grid size-5 place-items-center rounded-full border-2 ${t.done ? 'border-ok bg-ok text-white' : 'border-line-strong'}`} aria-hidden="true">
                  {t.done && (
                    <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M3 8.5l3 3 7-7" /></svg>
                  )}
                </span>
                {t.text}
              </span>
              <PlainButton onClick={() => onNavigate(t.go)} className="py-1 text-[13px]">
                {t.action}
              </PlainButton>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid gap-5 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Section title="Latest orders" aside={<PlainButton onClick={() => onNavigate('Orders')} className="py-1 text-[13px]">All orders</PlainButton>}>
          <ul className="divide-y divide-line">
            {orders.slice(0, 6).map((o) => (
              <li key={o.id} className="flex items-center gap-3 py-2.5">
                <Avatar person={o.customer} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">{o.customer.name}</p>
                  <p className="font-mono text-[11px] text-mute">
                    #{o.id}, {o.date}
                  </p>
                </div>
                <StatusPill status={o.status} />
                <span className="w-16 text-right font-mono text-[15px] text-ink">{money(o.total)}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Sold out" aside={<span className="font-mono text-[13px] text-mute">{outOfStock.length}</span>}>
          {outOfStock.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-mute">Everything is in stock.</p>
          ) : (
            <ul className="divide-y divide-line">
              {outOfStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] text-ink">{p.name}</span>
                    <span className="text-[13px] text-mute">{p.category}</span>
                  </span>
                  <button
                    type="button"
                    data-board="button"
                    onClick={() => onRestock(p)}
                    className="shrink-0 rounded-md bg-shop px-2.5 py-1 text-[13px] font-semibold text-white hover:bg-shop-hover active:scale-95"
                  >
                    Restock
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  )
}
