// Orders: tabs by status, search, sort, a table, pagination, and a dialog
// with the order's details where you can ship or refund it.
import { useEffect, useMemo, useState } from 'react'
import { Dropdown, PlainButton, SearchInput } from '../controls.jsx'
import { Pagination, Tabs } from '../navigation.jsx'
import { Dialog, dialogButton } from '../overlays.jsx'
import { Avatar, PageHeader, StatusPill, money } from './shared.jsx'

const PER_PAGE = 8
const SORTS = {
  Newest: (a, b) => b.id - a.id,
  Oldest: (a, b) => a.id - b.id,
  'Highest total': (a, b) => b.total - a.total,
}
const STATUS_TABS = ['All', 'Pending', 'Paid', 'Shipped', 'Refunded']

export default function OrdersPage({ orders, onSetStatus, showToast }) {
  const [tab, setTab] = useState('All')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Newest')
  const [pageNo, setPageNo] = useState(1)
  const [openId, setOpenId] = useState(null)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase().replace('#', '')
    return orders
      .filter((o) => tab === 'All' || o.status === tab)
      .filter((o) => q.length < 2 || o.customer.name.toLowerCase().includes(q) || String(o.id).includes(q))
      .sort(SORTS[sort])
  }, [orders, tab, search, sort])
  useEffect(() => setPageNo(1), [tab, search, sort])
  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE))
  const shown = visible.slice((pageNo - 1) * PER_PAGE, pageNo * PER_PAGE)
  const open = orders.find((o) => o.id === openId)

  function change(order, status) {
    const before = order.status
    onSetStatus(order.id, status)
    setOpenId(null)
    showToast({ kind: 'success', message: `Order #${order.id} marked ${status.toLowerCase()}.`, undo: () => onSetStatus(order.id, before) })
  }

  const tabs = STATUS_TABS.map((s) => ({ id: s, label: s, count: s === 'All' ? orders.length : orders.filter((o) => o.status === s).length }))

  return (
    <>
      <PageHeader
        title="Orders"
        sub={`${orders.length} orders this month`}
        actions={<PlainButton onClick={() => showToast({ kind: 'info', message: `Exported ${visible.length} orders to CSV.` })}>Export</PlainButton>}
      />

      <Tabs tabs={tabs} value={tab} onChange={setTab}>
        <div className="mb-4 grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_220px]">
          <SearchInput value={search} onChange={setSearch} label="Search orders" placeholder="Customer name or #1080" hint="Finds a customer or an order number." />
          <Dropdown label="Sort" options={Object.keys(SORTS)} value={sort} placeholder="Newest" onChange={setSort} />
        </div>

        {shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong p-10 text-center text-[15px] text-mute">No orders match.</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-left text-[15px]">
              <thead className="bg-surface-2 text-[13px] text-ink-2">
                <tr>
                  <th className="px-3 py-2 font-semibold">Order</th>
                  <th className="px-3 py-2 font-semibold">Customer</th>
                  <th className="px-3 py-2 font-semibold">Date</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 text-right font-semibold">Total</th>
                  <th className="px-3 py-2">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-2">
                    <td className="px-3 py-2 font-mono text-[13px] text-ink">#{o.id}</td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2.5">
                        <Avatar person={o.customer} size="size-7" />
                        <span className="truncate text-ink">{o.customer.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-ink-2">{o.date}</td>
                    <td className="px-3 py-2">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-ink">{money(o.total)}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        data-board="button"
                        onClick={() => setOpenId(o.id)}
                        className="rounded-md border border-line-strong px-2 py-0.5 text-[13px] font-semibold text-ink-2 hover:border-ink hover:text-ink"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={pageNo} pages={pages} total={visible.length} perPage={PER_PAGE} onChange={setPageNo} />
      </Tabs>

      <Dialog
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open ? `Order #${open.id}` : ''}
        width={460}
        actions={
          open && (
            <>
              <button type="button" data-board="button" onClick={() => setOpenId(null)} className={dialogButton.secondary}>
                Close
              </button>
              {(open.status === 'Pending' || open.status === 'Paid') && (
                <button type="button" data-board="button" onClick={() => change(open, open.status === 'Pending' ? 'Paid' : 'Shipped')} className={dialogButton.primary}>
                  {open.status === 'Pending' ? 'Mark as paid' : 'Mark as shipped'}
                </button>
              )}
              {open.status === 'Shipped' && (
                <button type="button" data-board="button" onClick={() => change(open, 'Refunded')} className="rounded-md bg-bad px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-[#a82417]">
                  Refund
                </button>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="grid gap-4">
            <div className="flex items-center gap-3">
              <Avatar person={open.customer} />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-ink">{open.customer.name}</p>
                <p className="truncate text-[13px] text-mute">
                  {open.customer.email}, {open.customer.city}
                </p>
              </div>
              <span className="ml-auto">
                <StatusPill status={open.status} />
              </span>
            </div>
            <ul className="divide-y divide-line rounded-lg border border-line">
              {open.items.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 px-3 py-2 text-[15px]">
                  <span className="text-ink">{p.name}</span>
                  <span className="font-mono text-ink">{money(p.price)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 bg-surface-2 px-3 py-2 text-[15px] font-semibold">
                <span className="text-ink">Total</span>
                <span className="font-mono text-ink">{money(open.total)}</span>
              </li>
            </ul>
          </div>
        )}
      </Dialog>
    </>
  )
}
