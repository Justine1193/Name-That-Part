// ─────────────────────────────────────────────────────────────────────────────
// Inspector — the "hover anything to see its name" engine.
//
// How it works:
//  • Anything on screen can be named by two attributes:
//      data-board="slider"   on a whole component (a Slider)
//      data-part="thumb"     on one part inside it (its Thumb)
//    The pair "slider:thumb" is looked up in the terms from the database.
//  • When the mouse moves, we collect every named element under the pointer
//    and pick the SMALLEST one: that is the most specific part. (We measure
//    boxes instead of using the clicked element, so invisible things like a
//    hit area, or parts behind others, can still be found.)
//  • An orange outline + name tag is drawn on top, and the details panel shows
//    the definition and a ready-to-copy instruction.
//
// <InspectorProvider terms={...}>       holds the state
//   <InspectArea> ...the live app... </InspectArea>
//   <DetailsPanel />                    shows what is hovered
// </InspectorProvider>
// ─────────────────────────────────────────────────────────────────────────────
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const Ctx = createContext(null)
export const useInspector = () => useContext(Ctx)

// Turn a layer's boards into a quick lookup: "slider" → board, "slider:thumb" → part.
export function buildTerms(boards) {
  const terms = {}
  for (const board of boards) {
    terms[board.slug] = { id: board.slug, kind: 'component', board, term: board.title }
    for (const part of board.parts) terms[`${board.slug}:${part.key}`] = { id: `${board.slug}:${part.key}`, kind: 'part', board, part, term: part.term }
  }
  return terms
}

// Which term (if any) an element stands for.
function termIdOf(el, terms) {
  const part = el.getAttribute('data-part')
  if (part) {
    const owner = el.closest('[data-board]')
    const id = owner && `${owner.getAttribute('data-board')}:${part}`
    return id && terms[id] ? id : null
  }
  const board = el.getAttribute('data-board')
  return board && terms[board] ? board : null
}

// Popups (tooltip, menu, modal, toast) carry data-layer. When the pointer is
// over a popup, only things inside that popup count, and things hidden
// underneath it are ignored.
const layerOf = (el) => el?.closest('[data-layer]') ?? null

// All named elements under the point (x, y), smallest first.
function namedAt(root, terms, x, y) {
  const top = document.elementFromPoint(x, y) // the topmost thing on screen there
  const topLayer = top && root.contains(top) ? layerOf(top) : undefined
  const hits = []
  for (const el of root.querySelectorAll('[data-part],[data-board]')) {
    const id = termIdOf(el, terms)
    if (!id) continue
    if (topLayer !== undefined && layerOf(el) !== topLayer) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    const padX = r.width < 10 ? 5 : 0 // thin things (a 4 px track) get a little slack
    const padY = r.height < 10 ? 5 : 0
    if (x >= r.left - padX && x <= r.right + padX && y >= r.top - padY && y <= r.bottom + padY) {
      hits.push({ id, el, area: (r.width + 2 * padX) * (r.height + 2 * padY), isPart: el.hasAttribute('data-part') })
    }
  }
  return hits.sort((a, b) => a.area - b.area || b.isPart - a.isPart)
}

export function InspectorProvider({ terms, children }) {
  const rootRef = useRef(null)
  const [hover, setHover] = useState(null) // { id, el, path } under the pointer right now
  const [last, setLast] = useState(null) // the last thing hovered (kept for the panel)
  const [pinned, setPinned] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [, setTick] = useState(0) // forces the outline to follow moving elements
  const pointer = useRef(null)

  const update = useCallback(() => {
    const root = rootRef.current
    const p = pointer.current
    if (!root || !p) return
    const hits = namedAt(root, terms, p.x, p.y)
    if (!hits.length) return setHover(null)
    const top = hits[0]
    const next = { id: top.id, el: top.el, path: [...new Set(hits.map((h) => h.id).reverse())] }
    setHover((h) => (h && h.id === next.id && h.el === next.el && h.path.join() === next.path.join() ? h : next))
    setLast(next)
    setTick((t) => t + 1)
  }, [terms])

  // Re-check when the page scrolls, resizes or the app changes (e.g. a thumb
  // being dragged), so the outline stays on the right thing.
  useEffect(() => {
    let frame = 0
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), update()))
    }
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    const observer = new MutationObserver(schedule)
    if (rootRef.current) observer.observe(rootRef.current, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
    }
  }, [update])

  // P pins / unpins what is hovered, so you can read it while moving away.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'p' && e.key !== 'P') return
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      setPinned((p) => (p ? null : last?.id ?? null))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last])

  // Show a term on screen: scroll to its element and outline it.
  const reveal = useCallback(
    (id) => {
      const root = rootRef.current
      const el = root && [...root.querySelectorAll('[data-part],[data-board]')].find((x) => termIdOf(x, terms) === id)
      if (!el) return false
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      const owner = id.split(':')[0]
      const next = { id, el, path: owner === id ? [id] : [owner, id] }
      setHover(next)
      setLast(next)
      pointer.current = null
      return true
    },
    [terms],
  )

  const value = useMemo(
    () => ({
      terms,
      rootRef,
      hover,
      current: pinned ? { id: pinned, path: last?.id === pinned ? last.path : [pinned] } : last,
      pinned,
      setPinned,
      showAll,
      setShowAll,
      reveal,
      track(x, y) {
        pointer.current = { x, y }
        update()
      },
      leave() {
        pointer.current = null
        setHover(null)
      },
      focusOn(el) {
        pointer.current = null // the keyboard is in charge now, not the mouse
        for (let node = el; node && node !== rootRef.current; node = node.parentElement) {
          const id = termIdOf(node, terms)
          if (id) {
            const next = { id, el: node, path: [id] }
            setHover(next)
            setLast(next)
            return
          }
        }
      },
    }),
    [terms, hover, last, pinned, showAll, reveal, update],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// The area whose contents can be inspected.
export function InspectArea({ children, className = '' }) {
  const ins = useInspector()
  return (
    <div
      ref={ins.rootRef}
      className={className}
      onPointerMove={(e) => ins.track(e.clientX, e.clientY)}
      onPointerDown={(e) => ins.track(e.clientX, e.clientY)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && ins.leave()}
      onFocus={(e) => e.target.matches(':focus-visible') && ins.focusOn(e.target)}
    >
      {children}
      <Overlay />
    </div>
  )
}

// The orange outline and name tag, drawn above everything.
function Overlay() {
  const { hover, terms, showAll, rootRef } = useInspector()
  if (!hover?.el?.isConnected) return null
  const info = terms[hover.id]
  const board = info.board
  const box = hover.el.getBoundingClientRect()

  // "Show all names": every named part of the same component gets a small tag.
  const siblings =
    showAll && rootRef.current
      ? [...rootRef.current.querySelectorAll('[data-part]')]
          .map((el) => ({ el, id: termIdOf(el, terms) }))
          .filter((s) => s.id && s.id.startsWith(`${board.slug}:`) && s.el !== hover.el)
          .map((s) => ({ ...s, r: s.el.getBoundingClientRect() }))
          .filter((s) => s.r.width || s.r.height)
      : []

  const tagAbove = box.top > 84
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      {siblings.map((s) => (
        <div key={s.id + s.r.left} className="fixed rounded-[3px] border border-dashed border-callout/60" style={{ left: s.r.left - 2, top: s.r.top - 2, width: s.r.width + 4, height: s.r.height + 4 }}>
          <span className="absolute -top-[17px] left-0 whitespace-nowrap rounded-sm bg-ink-950/90 px-1 font-mono text-[10px] text-callout-soft">{terms[s.id].term}</span>
        </div>
      ))}
      <div
        className="fixed rounded-[4px] outline-2 outline-callout shadow-[0_0_0_4px_rgb(255_122_26/0.18)] [outline-style:solid]"
        style={{ left: box.left - 3, top: box.top - 3, width: box.width + 6, height: box.height + 6 }}
      >
        <span
          className={`absolute left-[-2px] flex items-baseline gap-1.5 whitespace-nowrap rounded-md bg-callout px-2 py-0.5 text-[12.5px] font-semibold text-ink-950 shadow-lg ${
            tagAbove ? 'bottom-[calc(100%+5px)]' : 'top-[calc(100%+5px)]'
          }`}
        >
          {info.term}
          {info.kind === 'part' && <span className="text-[11px] font-medium text-ink-950/60">{board.title}</span>}
        </span>
      </div>
    </div>,
    document.body,
  )
}
