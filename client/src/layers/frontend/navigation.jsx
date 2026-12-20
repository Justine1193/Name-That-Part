// Navigation pieces of the Shopco demo app: navbar, sidebar, tabs, pagination.
// "@3xl:" classes are container queries: they react to the width of the app
// window (Desktop / Phone switch), not the width of your browser.
import { useLayoutEffect, useRef, useState } from 'react'

// ── Navbar ───────────────────────────────────────────────────────────────────
export function Navbar({ links, current, onNavigate, onCta }) {
  const [open, setOpen] = useState(false)
  const link = (l, block) => (
    <a
      key={l}
      href="#"
      onClick={(e) => {
        e.preventDefault()
        onNavigate(l)
        setOpen(false)
      }}
      aria-current={l === current ? 'page' : undefined}
      data-part={l === current ? 'active_link' : undefined}
      className={`rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors ${block ? 'block' : ''} ${l === current ? 'bg-white/[0.06] text-paper' : 'text-mute hover:text-paper'}`}
    >
      {l}
    </a>
  )
  return (
    <header data-board="navbar" className="relative border-b border-line bg-ink-900">
      <nav aria-label="Main" className="flex h-14 items-center justify-between gap-3 px-4">
        <a href="#" onClick={(e) => e.preventDefault()} data-part="logo" className="flex items-center gap-2 text-[15px] font-semibold text-paper">
          <span className="size-3.5 rotate-45 rounded-[3px] bg-paper" aria-hidden="true" />
          Shopco
        </a>
        <div data-part="nav_links" className="hidden items-center gap-1 @3xl:flex">
          {links.map((l) => link(l))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" data-part="cta" onClick={onCta} className="hidden rounded-md bg-hot px-3 py-1.5 text-[13px] font-semibold text-ink-950 hover:bg-[#ffdd66] @sm:block">
            Upgrade
          </button>
          <button
            type="button"
            data-part="hamburger"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 place-items-center rounded-md text-soft hover:bg-white/5 hover:text-paper @3xl:hidden"
          >
            <svg viewBox="0 0 20 20" className="size-5" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {open ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </nav>
      {open && (
        <div data-part="nav_links" className="border-t border-line bg-ink-850 p-2 @3xl:hidden">
          {links.map((l) => link(l, true))}
        </div>
      )}
    </header>
  )
}

// ── Sidebar ──────────────────────────────────────────────────────────────────
const ICONS = {
  Overview: 'M2.5 2.5h4.5v5H2.5zM9 2.5h4.5v3H9zM9 7.5h4.5v6H9zM2.5 9.5h4.5v4H2.5z',
  Products: 'M2.5 5l5.5-3 5.5 3v6l-5.5 3-5.5-3zM2.5 5l5.5 3 5.5-3M8 8v6',
  Orders: 'M2 9l2-6h8l2 6v4H2zM2 9h3.5l1 1.5h3L10.5 9H14',
  Customers: 'M6 7a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.5 14c.4-2.5 2.2-4 4.5-4s4.1 1.5 4.5 4M11 2.5a2.5 2.5 0 010 4.5M12.5 10c1.2.5 2 1.8 2.2 4',
  Settings: 'M8 5.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2',
}

export function Sidebar({ items, current, onNavigate, badges }) {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div data-board="sidebar" className="hidden shrink-0 @3xl:block">
      <aside
        data-part="sidebar"
        aria-label="App navigation"
        className="sticky top-0 flex h-full min-h-[560px] flex-col border-r border-line bg-ink-900 p-2 transition-[width] duration-200"
        style={{ width: collapsed ? 56 : 196 }}
      >
        {!collapsed && (
          <p data-part="section_heading" className="mb-1 mt-2 self-start px-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
            Store
          </p>
        )}
        <nav className="flex flex-col gap-0.5">
          {items.map((item) => {
            const on = item === current
            return (
              <a
                key={item}
                href="#"
                title={collapsed ? item : undefined}
                aria-current={on ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(item)
                }}
                data-part={on ? 'active_item' : 'nav_item'}
                className={`relative flex h-9 items-center gap-3 rounded-md px-2.5 text-[13.5px] transition-colors ${on ? 'bg-white/[0.08] text-paper' : 'text-mute hover:bg-white/[0.04] hover:text-paper'}`}
              >
                <svg viewBox="0 0 16 16" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                  <path d={ICONS[item]} />
                </svg>
                {!collapsed && <span className="truncate">{item}</span>}
                {badges[item] > 0 &&
                  (collapsed ? (
                    <span data-part="badge" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-hot" aria-label={`${badges[item]} new`} />
                  ) : (
                    <span data-part="badge" className="ml-auto rounded-full bg-hot px-1.5 font-mono text-[11px] font-semibold text-ink-950">
                      {badges[item]}
                    </span>
                  ))}
              </a>
            )
          })}
        </nav>
        <button
          type="button"
          data-part="collapse_button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          className="mt-auto flex h-9 items-center gap-3 rounded-md px-2.5 text-[13px] text-mute hover:bg-white/[0.04] hover:text-paper"
        >
          <svg viewBox="0 0 16 16" className={`size-[18px] shrink-0 transition-transform ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M10 4L6 8l4 4" />
          </svg>
          {!collapsed && 'Collapse'}
        </button>
      </aside>
    </div>
  )
}

// ── Tabs ─────────────────────────────────────────────────────────────────────
export function Tabs({ tabs, value, onChange, children }) {
  const refs = useRef({})
  const [bar, setBar] = useState({ left: 0, width: 0 })
  useLayoutEffect(() => {
    const el = refs.current[value]
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
  }, [value])

  const usable = tabs.filter((t) => !t.disabled)
  const onKeyDown = (e) => {
    const i = usable.findIndex((t) => t.id === value)
    const next = e.key === 'ArrowRight' ? usable[(i + 1) % usable.length] : e.key === 'ArrowLeft' ? usable[(i - 1 + usable.length) % usable.length] : null
    if (!next) return
    e.preventDefault()
    onChange(next.id)
    refs.current[next.id]?.focus()
  }

  return (
    <div data-board="tabs">
      <div role="tablist" aria-label="Product status" data-part="tab_list" onKeyDown={onKeyDown} className="relative flex overflow-x-auto border-b border-line">
        {tabs.map((t) => {
          const selected = t.id === value
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[t.id] = el
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={selected}
              aria-controls="tab-panel"
              aria-disabled={t.disabled || undefined}
              tabIndex={selected ? 0 : -1}
              data-part={selected ? 'active_tab' : 'tab'}
              onClick={() => !t.disabled && onChange(t.id)}
              className={`h-10 shrink-0 px-4 text-[14px] font-medium outline-none transition-colors focus-visible:bg-white/5 ${
                t.disabled ? 'cursor-not-allowed text-line-strong' : selected ? 'text-paper' : 'text-mute hover:text-paper'
              }`}
            >
              {t.label}
              {typeof t.count === 'number' && <span className="ml-1.5 font-mono text-[11.5px] text-mute">{t.count}</span>}
            </button>
          )
        })}
        <span data-part="indicator" className="absolute bottom-0 h-0.5 rounded bg-paper transition-[left,width] duration-200 ease-out" style={bar} />
      </div>
      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${value}`} data-part="panel" className="pt-5">
        {children}
      </div>
    </div>
  )
}

// ── Pagination ───────────────────────────────────────────────────────────────
function pageList(page, pages) {
  const wanted = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b)
  const out = []
  wanted.forEach((p, i) => {
    if (i > 0 && p - wanted[i - 1] > 1) out.push(`gap${i}`)
    out.push(p)
  })
  return out
}

export function Pagination({ page, pages, total, perPage, onChange }) {
  if (total === 0) return null
  const from = (page - 1) * perPage + 1
  const to = Math.min(total, page * perPage)
  const arrow = (label, part, disabled, target, d) => (
    <button
      type="button"
      data-part={part}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(target)}
      className="grid size-9 place-items-center rounded-md border border-line-strong text-soft transition-colors hover:border-mute hover:text-paper disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d={d} />
      </svg>
    </button>
  )
  return (
    <div data-board="pagination" className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p data-part="summary" className="text-[13px] text-soft">
        Showing <span className="font-mono text-paper">{from}–{to}</span> of <span className="font-mono text-paper">{total}</span>
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        {arrow('Previous page', 'previous', page === 1, page - 1, 'M10 4L6 8l4 4')}
        {pageList(page, pages).map((p) =>
          typeof p === 'string' ? (
            <span key={p} data-part="ellipsis" className="grid h-9 w-6 place-items-center font-mono text-[13px] text-mute">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              data-part={p === page ? 'current_page' : 'page_number'}
              onClick={() => onChange(p)}
              className={`grid h-9 min-w-9 place-items-center rounded-md px-2 font-mono text-[13px] transition-colors ${p === page ? 'bg-paper font-semibold text-ink-950' : 'text-soft hover:bg-white/5 hover:text-paper'}`}
            >
              {p}
            </button>
          ),
        )}
        {arrow('Next page', 'next', page === pages, page + 1, 'M6 4l4 4-4 4')}
      </nav>
    </div>
  )
}
