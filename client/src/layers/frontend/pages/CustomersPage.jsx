// Customers: a directory with search, a plan filter, a toggle, a skeleton
// while it loads, cards, and pagination.
import { useEffect, useMemo, useState } from 'react'
import { PLANS } from '../data.js'
import { Dropdown, PlainButton, PrimaryButton, SearchInput, Toggle } from '../controls.jsx'
import { Pagination } from '../navigation.jsx'
import { SkeletonCard } from '../content.jsx'
import { Avatar, PageHeader, money } from './shared.jsx'

const PER_PAGE = 9
const PLAN_STYLE = { Free: 'border-line-strong text-ink-2', Member: 'border-shop/50 text-shop', VIP: 'border-shop bg-shop text-white' }

export default function CustomersPage({ customers, showToast }) {
  const [search, setSearch] = useState('')
  const [plan, setPlan] = useState(null)
  const [repeatOnly, setRepeatOnly] = useState(false)
  const [pageNo, setPageNo] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 700)
    return () => clearTimeout(id)
  }, [])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return customers
      .filter((c) => q.length < 2 || c.name.toLowerCase().includes(q) || c.email.includes(q))
      .filter((c) => !plan || plan === 'All plans' || c.plan === plan)
      .filter((c) => !repeatOnly || c.orders >= 3)
  }, [customers, search, plan, repeatOnly])
  useEffect(() => setPageNo(1), [search, plan, repeatOnly])
  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE))
  const shown = visible.slice((pageNo - 1) * PER_PAGE, pageNo * PER_PAGE)

  return (
    <>
      <PageHeader
        title="Customers"
        sub={`${customers.length} people have bought from you`}
        actions={<PrimaryButton onClick={() => showToast({ kind: 'info', message: 'Invite link copied (just for show).' })}>Invite customer</PrimaryButton>}
      />

      <div className="mb-5 grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_200px_auto] @3xl:items-start">
        <SearchInput value={search} onChange={setSearch} label="Search customers" placeholder="Name or email" hint="Finds people by name or email." />
        <Dropdown label="Plan" options={['All plans', ...PLANS]} value={plan} placeholder="All plans" onChange={setPlan} />
        <div className="@3xl:pt-8">
          <Toggle label="Repeat buyers only" hint="3 or more orders" on={repeatOnly} onChange={setRepeatOnly} />
        </div>
      </div>

      {loading ? (
        <div data-board="skeleton-loader" aria-busy="true" aria-label="Loading customers" className="grid gap-3 @lg:grid-cols-2 @5xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <SkeletonCard key={i} compact />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong p-10 text-center text-[15px] text-mute">No customers match.</div>
      ) : (
        <ul className="grid gap-3 @lg:grid-cols-2 @5xl:grid-cols-3">
          {shown.map((c) => (
            <li key={c.id} className="rounded-xl border border-line bg-surface p-3">
              <div className="flex items-center gap-3">
                <Avatar person={c} size="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">{c.name}</p>
                  <p className="truncate text-[13px] text-mute">{c.email}</p>
                </div>
                <span className={`rounded-full border px-2 py-px text-[11px] font-semibold ${PLAN_STYLE[c.plan]}`}>{c.plan}</span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-[13px] text-ink-2">
                  {c.city}, {c.orders} orders, <span className="font-mono">{money(c.spent)}</span>
                </p>
                <PlainButton onClick={() => showToast({ kind: 'success', message: `Message sent to ${c.name}.` })} className="px-2 py-0.5 text-[13px]">
                  Message
                </PlainButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!loading && <Pagination page={pageNo} pages={pages} total={visible.length} perPage={PER_PAGE} onChange={setPageNo} />}
    </>
  )
}
