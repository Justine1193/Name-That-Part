// OneAtATime — shows one item of a long list at a time, so a layer is about
// one screen tall. The picker is a short line of stops, like the header map:
//   ◀  03 / 14  Micro-interactions ▾  ▶     arrows step, the name opens a menu
//   ●━━━●━━━◉───○───○───○ …                 one stop per item; hover names it
// Previous / Next under the item walk on in order. ← → keys work in the bar.
//   items: [{ id, label, render: () => <… /> }]
import { useEffect, useId, useRef, useState } from 'react'
import { useGoTo } from '../inspector/index.js'

const pad = (n) => String(n).padStart(2, '0')

function Arrow({ back, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={`shrink-0 ${back ? 'rotate-180' : ''} ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

function StepButton({ back, disabled, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink text-ink transition-colors hover:bg-ink hover:text-surface disabled:cursor-not-allowed disabled:border-line disabled:text-line-strong disabled:hover:bg-transparent"
    >
      <Arrow back={back} />
    </button>
  )
}

export default function OneAtATime({ items, label }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const topRef = useRef(null)
  const menuRef = useRef(null)
  const listId = useId()
  const at = Math.min(index, items.length - 1)
  const item = items[at]

  // Asked to show a part (search, link): switch to the item it belongs to.
  useGoTo((board) => {
    const i = items.findIndex((it) => it.id === board)
    if (i >= 0) setIndex(i)
  })

  // Close the menu on a click outside it or on Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!item) return null
  const n = items.length

  function show(i) {
    setIndex(Math.max(0, Math.min(n - 1, i)))
    setOpen(false)
    // Coming from the buttons under the item: bring the picker back into view.
    const top = topRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) topRef.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <div ref={topRef} className="scroll-mt-28">
      {/* the picker */}
      <nav
        aria-label={label}
        onKeyDown={(e) => {
          if (open || e.target.closest('[role=listbox]')) return
          if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1) }
          if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1) }
        }}
        className="mb-5 rounded-xl border-2 border-ink bg-surface px-3 pb-4 pt-3 sm:px-4"
      >
        <div className="flex items-center gap-3">
          <StepButton back disabled={at === 0} label={at > 0 ? `Previous: ${items[at - 1].label}` : 'Previous'} onClick={() => show(at - 1)} />

          <div ref={menuRef} className="relative min-w-0 flex-1">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => setOpen((o) => !o)}
              className="mx-auto flex max-w-full flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-2 sm:flex-row sm:gap-2.5 sm:px-3"
            >
              <span className="shrink-0 font-mono text-[13px] font-medium text-accent-soft">{pad(at + 1)} / {pad(n)}</span>
              <span className="line-clamp-2 text-center text-[16px] font-extrabold leading-tight text-ink sm:truncate sm:text-[20px]">{item.label}</span>
              <svg viewBox="0 0 16 16" className={`hidden size-4 shrink-0 text-ink-2 transition-transform sm:block ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 6l4 4 4-4" />
              </svg>
            </button>

            {/* data-layer marks the menu as a pop-up, so pointing at it never
                names the tiles hidden underneath (see Inspector.jsx) */}
            {open && (
              <ul
                id={listId}
                role="listbox"
                data-layer=""
                aria-label={label}
                className="absolute left-1/2 top-full z-30 mt-2 max-h-[min(420px,60vh)] w-[min(340px,88vw)] -translate-x-1/2 overflow-y-auto rounded-xl border-2 border-ink bg-surface p-1.5 shadow-[0_12px_30px_rgb(20_33_61/0.16)]"
              >
                {items.map((it, i) => (
                  <li key={it.id} role="option" aria-selected={i === at}>
                    <button
                      type="button"
                      onClick={() => show(i)}
                      className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[15px] transition-colors ${i === at ? 'bg-card font-semibold text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
                    >
                      <span className={`w-6 shrink-0 font-mono text-[13px] ${i === at ? 'text-accent-soft' : 'text-mute'}`}>{pad(i + 1)}</span>
                      {it.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <StepButton disabled={at === n - 1} label={at < n - 1 ? `Next: ${items[at + 1].label}` : 'Next'} onClick={() => show(at + 1)} />
        </div>

        {/* the line: one stop per item, filled up to where you are */}
        {n > 1 && (
          <div className="relative mx-5 mt-4 h-4" aria-hidden="false">
            <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
            <span aria-hidden="true" className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent transition-[width] duration-300 ease-out" style={{ width: `${(at / (n - 1)) * 100}%` }} />
            {items.map((it, i) => {
              const here = i === at
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`${pad(i + 1)}: ${it.label}`}
                  aria-current={here ? 'step' : undefined}
                  className="group absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                  style={{ left: `${(i / (n - 1)) * 100}%` }}
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      here ? 'size-4 border-[4px] border-accent bg-surface' : i < at ? 'size-2.5 bg-accent group-hover:scale-125' : 'size-2.5 bg-line-strong group-hover:scale-125 group-hover:bg-ink'
                    }`}
                  />
                  <span className="pointer-events-none absolute bottom-full mb-1.5 whitespace-nowrap rounded-[4px] bg-ink px-1.5 py-0.5 text-[11px] font-semibold text-surface opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    {it.label}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </nav>

      <div key={item.id}>{item.render()}</div>

      {/* after reading an item: the next one is one click away */}
      {n > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          {at > 0 ? (
            <button type="button" onClick={() => show(at - 1)} className="inline-flex min-w-0 items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-[15px] font-extrabold text-ink transition-colors hover:bg-ink hover:text-surface">
              <Arrow back />
              <span className="truncate">{items[at - 1].label}</span>
            </button>
          ) : <span />}
          {at < n - 1 && (
            <button type="button" onClick={() => show(at + 1)} className="inline-flex min-w-0 items-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-extrabold text-surface transition-colors hover:bg-accent hover:text-on-accent">
              <span className="truncate">Next: {items[at + 1].label}</span>
              <Arrow />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
