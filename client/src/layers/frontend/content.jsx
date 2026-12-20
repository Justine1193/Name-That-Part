// Content pieces of the Shopco demo app: carousel, product grid with a
// skeleton loader, and the help accordion.
import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// ── Carousel ─────────────────────────────────────────────────────────────────
const SLIDES = [
  { title: 'Desk week: 20% off lamps', sub: 'Ends Sunday', tone: 'bg-shop text-white', subTone: 'text-white/85' },
  { title: 'New: stationery bundle', sub: 'Notebook, pens and a planner', tone: 'bg-ink text-white', subTone: 'text-white/80' },
  { title: 'Free shipping over $50', sub: 'Every order, every day', tone: 'bg-surface-3 text-ink', subTone: 'text-ink-2' },
  { title: 'Kitchen restock', sub: 'Mugs and bottles are back', tone: 'bg-[#e6efee] text-shop', subTone: 'text-ink-2' },
]

export function Carousel() {
  const [index, setIndex] = useState(0)
  const start = useRef(null)
  const go = (i) => setIndex(Math.max(0, Math.min(SLIDES.length - 1, i)))
  const arrow = (dir) => (
    <button
      type="button"
      data-part="arrows"
      aria-label={dir < 0 ? 'Previous slide' : 'Next slide'}
      onClick={() => go(index + dir)}
      className={`absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-line-strong bg-surface text-ink hover:bg-surface-2 ${dir < 0 ? 'left-2' : 'right-2'}`}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d={dir < 0 ? 'M10 4L6 8l4 4' : 'M6 4l4 4-4 4'} />
      </svg>
    </button>
  )
  return (
    <section data-board="carousel" aria-roledescription="carousel" aria-label="Featured" className="mb-6">
      <div
        data-part="viewport"
        className="relative touch-pan-y rounded-xl border border-line-strong bg-surface p-1.5"
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          if (start.current === null) return
          const dx = e.clientX - start.current
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1)) // swipe
          start.current = null
        }}
      >
        <div className="h-36 overflow-hidden rounded-lg">
        <div className="flex h-full transition-transform duration-300 ease-out" style={{ width: `${SLIDES.length * 100}%`, transform: `translateX(-${(index * 100) / SLIDES.length}%)` }}>
          {SLIDES.map((s, i) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SLIDES.length}`}
              data-part={i === index ? 'slide' : undefined}
              className={`relative flex h-full flex-col justify-end px-14 pb-5 ${s.tone}`}
              style={{ width: `${100 / SLIDES.length}%` }}
            >
              <p className="relative text-[24px] font-extrabold leading-tight tracking-[-0.01em]">{s.title}</p>
              <p className={`relative mt-1 text-[15px] ${s.subTone}`}>{s.sub}</p>
            </div>
          ))}
        </div>
        </div>
        {index > 0 && arrow(-1)}
        {index < SLIDES.length - 1 && arrow(1)}
      </div>
      <div data-part="dots" className="mx-auto mt-2.5 flex w-fit items-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index ? 'true' : undefined}
            onClick={() => go(i)}
            className={`h-2 rounded-full transition-all duration-200 ${i === index ? 'w-5 bg-ink' : 'w-2 bg-line-strong hover:bg-mute'}`}
          />
        ))}
      </div>
    </section>
  )
}

// ── Product grid + skeleton loader ───────────────────────────────────────────
export function SkeletonCard({ compact }) {
  return (
    <div data-part="skeleton" className={`relative overflow-hidden rounded-xl border border-line bg-surface-2 p-3 ${compact ? 'flex items-center gap-3' : ''}`}>
      <div data-part="avatar_placeholder" className={`rounded-full bg-fill ${compact ? 'size-10 shrink-0' : 'mb-3 size-12'}`} />
      <div data-part="text_lines" className="flex flex-1 flex-col gap-2">
        <div className="h-2.5 w-2/3 rounded bg-fill" />
        <div className="h-2.5 w-full rounded bg-fill" />
        <div className="h-2.5 w-2/5 rounded bg-fill" />
      </div>
      <div data-part="shimmer" className="sweep pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-ink/[0.08] to-transparent" />
    </div>
  )
}

export function ProductGrid({ products, loading, compact, perPage, onAdd }) {
  const grid = compact ? 'grid gap-2' : 'grid gap-3 @lg:grid-cols-2 @5xl:grid-cols-3'
  if (loading) {
    return (
      <div data-board="skeleton-loader" aria-busy="true" aria-label="Loading products" className={grid}>
        {Array.from({ length: perPage }, (_, i) => (
          <SkeletonCard key={i} compact={compact} />
        ))}
      </div>
    )
  }
  if (products.length === 0) {
    return <div className="rounded-xl border border-dashed border-line-strong p-10 text-center text-[15px] text-mute">No products match these filters.</div>
  }
  return (
    <ul className={grid}>
      {products.map((p) => (
        <li key={p.id} className={`rounded-xl border border-line bg-surface-2 p-3 ${compact ? 'flex items-center gap-3' : ''}`}>
          <div className={`grid shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white ${compact ? 'size-10' : 'mb-3 size-12'}`} style={{ background: p.hue }} aria-hidden="true">
            {p.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-medium text-ink">{p.name}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-mute">
              <span>{p.category}</span>
              {!p.inStock && <span className="text-warn">out of stock</span>}
              {p.onSale && <span className="text-ok">on sale</span>}
              {p.status !== 'active' && <span className="font-semibold text-ink-2">{p.status}</span>}
            </p>
          </div>
          <div className={`flex items-center justify-between gap-2 ${compact ? '' : 'mt-3'}`}>
            <span className="font-mono text-[15px] text-ink">${p.price}</span>
            <button
              type="button"
              data-board="button"
              onClick={() => onAdd(p)}
              className="rounded-md border border-line-strong px-2 py-1 text-[13px] text-ink-2 hover:border-mute hover:text-ink active:scale-95"
            >
              Add to cart
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

// ── Accordion ────────────────────────────────────────────────────────────────
const FAQ = [
  { q: 'How do I add a product?', a: 'Press “Add product” at the top. A modal (dialog) opens with a small form.' },
  { q: 'Why does the list flash gray boxes?', a: 'That is the skeleton loader: placeholders shown while products load, so the page does not jump.' },
  { q: 'Can I undo a change?', a: 'Yes. After saving, the toast in the corner has an Undo button for 4 seconds.' },
]

export function Accordion() {
  const base = useId()
  const [open, setOpen] = useState([0])
  const toggle = (i) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))
  return (
    <section data-board="accordion" aria-label="Help" className="mt-10">
      <h2 className="mb-2 text-[16px] font-semibold text-ink">Help</h2>
      {FAQ.map((item, i) => {
        const isOpen = open.includes(i)
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={`${base}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-p${i}`}
                data-part="header"
                onClick={() => toggle(i)}
                className="flex h-11 w-full items-center justify-between text-left text-[15px] font-medium text-ink outline-none focus-visible:bg-ink/5"
              >
                {item.q}
                <svg data-part="chevron" viewBox="0 0 16 16" className={`size-4 text-mute transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${base}-p${i}`}
                  role="region"
                  aria-labelledby={`${base}-h${i}`}
                  data-part="panel"
                  className="overflow-hidden"
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <p className="pb-3 pr-6 text-[13px] leading-relaxed text-ink-2">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
            <div data-part="divider" className="h-px bg-line" />
          </div>
        )
      })}
    </section>
  )
}
