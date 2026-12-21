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
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { createPortal } from 'react-dom'

const Ctx = createContext(null)
export const useInspector = () => useContext(Ctx)

// Turn a layer's boards into a quick lookup: "slider" → board, "slider:thumb" → part.
// Every part also gets a stop code: the layer's letter + its number on the
// line, e.g. F-05 for the 5th part of the Frontend. Easy to say and to find.
export function buildTerms(boards, letter = '') {
  const terms = {}
  let n = 0
  for (const board of boards) {
    terms[board.slug] = { id: board.slug, kind: 'component', board, term: board.title }
    for (const part of board.parts) {
      n += 1
      const id = `${board.slug}:${part.key}`
      terms[id] = { id, kind: 'part', board, part, term: part.term, code: `${letter}-${String(n).padStart(2, '0')}` }
    }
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

export function InspectorProvider({ terms, startId, children }) {
  const rootRef = useRef(null)
  const [hover, setHover] = useState(null) // { id, el, path } under the pointer right now
  const [last, setLast] = useState(null) // the last thing hovered (kept for the panel)
  const [pinned, setPinned] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [tick, setTick] = useState(0) // redraws the outline when things move or disappear
  const pointer = useRef(null)

  const update = useCallback(() => {
    const root = rootRef.current
    const p = pointer.current
    if (!root) return
    if (!p) return setTick((t) => t + 1) // nothing under the pointer: just keep the outline on its element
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

  // On arrival, name one stop of this line (the board is never empty and the
  // sign shows the idea at once). The first hover, tap or Tab takes over.
  useEffect(() => {
    if (!startId) return
    let frame = 0
    let tries = 0
    const find = () => {
      const root = rootRef.current
      const el = root && [...root.querySelectorAll('[data-part],[data-board]')].find((x) => termIdOf(x, terms) === startId)
      if (el) {
        const next = { id: startId, el, path: [startId.split(':')[0], startId], seeded: true }
        setHover((h) => h ?? next)
        setLast((l) => l ?? next)
      } else if (tries++ < 120) frame = requestAnimationFrame(find)
    }
    find()
    return () => cancelAnimationFrame(frame)
  }, [startId, terms])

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
      tick,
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
    [terms, hover, last, pinned, showAll, reveal, update, tick], // eslint-disable-line react-hooks/exhaustive-deps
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

// The station sign: an outline in the current line's colour around the part,
// and a sign on a short post with its name and stop code. When a new part is
// named, GSAP unrolls the sign from its post (skipped for reduced motion).
function Overlay() {
  const { hover, terms, showAll, rootRef } = useInspector()
  const signRef = useRef(null)
  const postRef = useRef(null)
  const id = hover?.el?.isConnected ? hover.id : null

  useLayoutEffect(() => {
    if (!id || !signRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(postRef.current, { scaleY: 0 }, { scaleY: 1, duration: 0.12 })
      .fromTo(signRef.current, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.24 }, '-=0.02')
    return () => tl.kill()
  }, [id])

  if (!id) return null
  const info = terms[hover.id]
  const board = info.board
  const box = hover.el.getBoundingClientRect()
  // Inside a window that scrolls (Shopco, the landing page), a part scrolled
  // out of that window is hidden, so its sign must not float outside it.
  const scroller = hover.el.parentElement?.closest('.overflow-y-auto')
  if (scroller) {
    const view = scroller.getBoundingClientRect()
    if (box.bottom < view.top + 4 || box.top > view.bottom - 4) return null
  }

  // "Show all names": every named part of the same component gets a small tag.
  const siblings =
    showAll && rootRef.current
      ? [...rootRef.current.querySelectorAll('[data-part]')]
          .map((el) => ({ el, id: termIdOf(el, terms) }))
          .filter((s) => s.id && s.id.startsWith(`${board.slug}:`) && s.el !== hover.el)
          .map((s) => ({ ...s, r: s.el.getBoundingClientRect() }))
          .filter((s) => (s.r.width || s.r.height) && s.r.bottom > 0 && s.r.top < window.innerHeight) // only what is on screen
      : []

  // Where the sign goes. The starting sign (before any hover) sits below its
  // part so it never covers app text; a hovered part gets its sign above
  // when there is room. The sign always stays inside the app's frame.
  const above = !hover.seeded && box.top > 130
  const frame = rootRef.current?.getBoundingClientRect()
  const rightLimit = Math.min(window.innerWidth - 8, frame ? frame.right : window.innerWidth)
  const signWidth = info.term.length * 8.6 + (info.code ? 64 : 100)
  const alignRight = box.left - 3 + signWidth > rightLimit
  const anchor = alignRight ? { right: window.innerWidth - box.right - 3 } : { left: box.left - 3 }
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-30" aria-hidden="true">
      {siblings.map((s, i) => (
        // One label per element; several elements can share a name and a left edge,
        // so the position in the list is the only key that stays unique.
        <div key={i} className="fixed rounded-[3px] border-2 border-dashed border-accent/55" style={{ left: s.r.left - 3, top: s.r.top - 3, width: s.r.width + 6, height: s.r.height + 6 }}>
          <span className="absolute -top-[19px] left-0 whitespace-nowrap rounded-[3px] bg-surface px-1 text-[11px] font-semibold text-accent-soft shadow-[0_1px_3px_rgb(20_33_61/0.15)]">{terms[s.id].term}</span>
        </div>
      ))}
      <div
        className="fixed rounded-[5px] outline-[3px] outline-accent shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-accent)_16%,transparent)] [outline-style:solid]"
        style={{ left: box.left - 3, top: box.top - 3, width: box.width + 6, height: box.height + 6 }}
      />
      <div className="fixed" style={{ ...anchor, top: above ? box.top - 3 : box.bottom + 3 }}>
        <div className={`absolute flex ${above ? 'bottom-0 flex-col' : 'top-0 flex-col-reverse'} ${alignRight ? 'right-0 items-end' : 'left-0 items-start'}`}>
          <div ref={signRef} className="flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-accent py-1 pl-2.5 pr-1.5 text-on-accent shadow-[0_4px_10px_rgb(20_33_61/0.22)]">
            <span className="text-[15px] font-extrabold leading-tight">{info.term}</span>
            {info.code ? (
              <span className="rounded-[3px] bg-white px-1.5 py-px font-mono text-[11px] font-medium text-accent-soft">{info.code}</span>
            ) : (
              <span className="rounded-[3px] border border-current/70 px-1.5 py-px text-[11px] font-semibold">component</span>
            )}
          </div>
          <span ref={postRef} className={`mx-3 block h-3 w-[3px] bg-accent ${above ? 'origin-bottom' : 'origin-top'}`} />
        </div>
        {info.kind === 'part' && <span className="sr-only">{board.title}</span>}
      </div>
    </div>,
    document.body,
  )
}
