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
import { progress } from '../../lib/progress.js'

const Ctx = createContext(null)
export const useInspector = () => useContext(Ctx)

// A second, quieter context for the live screens. The main one changes on every
// mouse move; this one only changes when someone asks to SEE a certain part
// (from the search, a link or the parts list), so the screens stay fast.
//   target  "open whatever you need to, this part is about to be shown"
//   spot    the part being shown right now (a tooltip stays open for it)
const ScreenCtx = createContext({ target: null, spot: null })

// For a screen: run `open(board, part)` when a part is asked for, to switch to
// the right tab or open the right menu. It may return a clean-up function.
export function useGoTo(open) {
  const { target } = useContext(ScreenCtx)
  const latest = useRef(open)
  latest.current = open
  useEffect(() => {
    if (!target) return
    const [board, part] = target.id.split(':')
    return latest.current(board, part)
  }, [target])
}

// true while one of these parts is being shown, e.g. useSpot('tooltip:bubble')
export const useSpot = (...ids) => ids.includes(useContext(ScreenCtx).spot)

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

// Is this element really visible (it has a size and is not faded out)?
export function isShown(el) {
  const r = el.getBoundingClientRect()
  if (!r.width && !r.height) return false
  return el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true
}

const named = (root) => [...root.querySelectorAll('[data-part],[data-board]')]
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pathOf = (id) => (id.includes(':') ? [id.split(':')[0], id] : [id])

// The element that stands for a term, preferring one that is visible now.
function elementFor(root, terms, id) {
  const all = named(root).filter((el) => termIdOf(el, terms) === id)
  return all.find(isShown) ?? null
}

// All named elements under the point (x, y), smallest first.
function namedAt(root, terms, x, y) {
  const top = document.elementFromPoint(x, y) // the topmost thing on screen there
  const topLayer = top && root.contains(top) ? layerOf(top) : undefined
  const hits = []
  const views = new Map() // scrolling window → is the point inside it?
  for (const el of named(root)) {
    const id = termIdOf(el, terms)
    if (!id) continue
    if (topLayer !== undefined && layerOf(el) !== topLayer) continue
    // Things scrolled out of their window still have a box behind the navbar;
    // they must not be named there.
    const scroller = el.parentElement?.closest('.overflow-y-auto')
    if (scroller) {
      if (!views.has(scroller)) {
        const v = scroller.getBoundingClientRect()
        views.set(scroller, x >= v.left && x <= v.right && y >= v.top && y <= v.bottom)
      }
      if (!views.get(scroller)) continue
    }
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

// ── The "Find it" game ───────────────────────────────────────────────────────
const ROUNDS = 10

// A click counts when the wanted part is under the pointer and is the smallest
// thing there, or nearly (clicking the icon inside a button's padding is fine).
function isHit(hits, id) {
  const wanted = hits.find((h) => h.id === id)
  return Boolean(wanted) && (hits[0].id === id || wanted.area <= hits[0].area * 3)
}

// Every part on screen that can really be clicked: some are fully covered by
// others, and it would be unfair to ask for those.
function findable(root, terms) {
  const boxes = named(root)
    .map((el) => ({ id: termIdOf(el, terms), el }))
    .filter((b) => b.id && isShown(b.el))
    .map((b) => {
      const r = b.el.getBoundingClientRect()
      return { id: b.id, r, area: r.width * r.height }
    })
  const spots = [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5], [0.5, 0.1], [0.5, 0.9]]
  const ok = new Set()
  for (const b of boxes) {
    if (ok.has(b.id) || !terms[b.id].part) continue
    const reachable = spots.some(([fx, fy]) => {
      const x = b.r.left + b.r.width * fx
      const y = b.r.top + b.r.height * fy
      const hits = boxes.filter((o) => x >= o.r.left && x <= o.r.right && y >= o.r.top && y <= o.r.bottom).sort((p, q) => p.area - q.area)
      return isHit(hits, b.id)
    })
    if (reachable) ok.add(b.id)
  }
  return [...ok]
}

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// `at` is a part to show on arrival (from a link), `play` starts the game.
export function InspectorProvider({ terms, startId, layer, at, atKey, play, children }) {
  const rootRef = useRef(null)
  const [hover, setHover] = useState(null) // { id, el, path } under the pointer right now
  const [last, setLast] = useState(null) // the last thing hovered (kept for the panel)
  const [pinned, setPinned] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [tick, setTick] = useState(0) // redraws the outline when things move or disappear
  const pointer = useRef(null)
  const [target, setTarget] = useState(null) // a part the screen should open
  const [spot, setSpot] = useState(null) // the part being shown (kept open for a while)
  const [missing, setMissing] = useState(null) // asked for, but not on this screen
  const [game, setGame] = useState(null) // see startGame below
  const gameRef = useRef(null)
  gameRef.current = game
  const holdUntil = useRef(0) // ignore the mouse until then, so a shown part is not lost at once
  const lastXY = useRef(null)
  const trip = useRef(0) // the running "go to" search, so it can be cancelled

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
    setMissing(null)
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
    if (!startId || play || (at && terms[at])) return
    let frame = 0
    let tries = 0
    const find = () => {
      if (gameRef.current) return
      const root = rootRef.current
      const el = root && [...root.querySelectorAll('[data-part],[data-board]')].find((x) => termIdOf(x, terms) === startId)
      if (el) {
        const next = { id: startId, el, path: [startId.split(':')[0], startId], seeded: true }
        setHover((h) => h ?? next)
        setLast((l) => l ?? next)
      } else if (tries++ < 900) frame = requestAnimationFrame(find)
    }
    find()
    return () => cancelAnimationFrame(frame)
  }, [startId, terms]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pointing at a part for a moment counts as "found" (saved on this device).
  // Just passing over it does not.
  const seen = hover && !hover.seeded ? hover.id : null
  const asking = game?.phase === 'ask'
  useEffect(() => {
    if (!seen || asking || !terms[seen]?.part) return
    const id = setTimeout(() => progress.addFound(layer.category, seen), 600)
    return () => clearTimeout(id)
  }, [seen, asking, terms, layer.category])

  // P pins / unpins what is hovered, so you can read it while moving away.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'p' && e.key !== 'P') return
      if (e.ctrlKey || e.metaKey || e.altKey || gameRef.current) return
      if (e.target.closest?.('input, textarea, select, dialog, [contenteditable]')) return
      setPinned((p) => (p ? null : last?.id ?? null))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last])

  // Show a term on screen, wherever it is: ask the screen to open the right
  // tab or menu (useGoTo), wait until the part is there and has stopped
  // moving, then scroll to it and outline it.
  const goTo = useCallback(
    (id) => {
      if (!terms[id]) return
      clearTimeout(trip.current)
      pointer.current = null
      holdUntil.current = Infinity
      setGame(null)
      setPinned(null)
      setMissing(null)
      setHover(null)
      setLast({ id, el: null, path: pathOf(id) }) // the panel can explain it right away
      setSpot(id)
      setTarget({ id })

      const started = performance.now()
      let ready = null // when the screen itself was loaded
      let before = null
      let stillSince = 0
      const look = () => {
        const now = performance.now()
        const root = rootRef.current
        if (!ready && root?.querySelector('[data-part]')) ready = now
        const el = root && elementFor(root, terms, id)
        if (el) {
          const r = el.getBoundingClientRect()
          if (!before || Math.abs(before.top - r.top) + Math.abs(before.left - r.left) > 1) stillSince = now
          before = r
        }
        const tooLate = (ready && now - ready > 4000) || now - started > 15000
        if (el && (now - stillSince > 150 || tooLate)) {
          el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
          setHover({ id, el, path: pathOf(id) })
          setTarget(null)
          holdUntil.current = now + 1500
        } else if (tooLate) {
          setMissing(id)
          setTarget(null)
          holdUntil.current = 0
        } else trip.current = setTimeout(look, 40)
      }
      trip.current = setTimeout(look, 40)
    },
    [terms],
  )
  useEffect(() => () => clearTimeout(trip.current), [])

  // Arriving from the search or a shared link: /learn/frontend?at=slider.thumb
  useEffect(() => {
    if (at) goTo(at)
  }, [at, atKey, goTo])

  // Menus and tooltips opened for a part do not stay open for ever.
  useEffect(() => {
    if (!spot) return
    const id = setTimeout(() => setSpot(null), 15000)
    return () => clearTimeout(id)
  }, [spot])

  // The game: names are hidden, and you click the part you are asked for.
  //   { queue, i, phase, wrong, tries, results }
  //   phase: 'ask' → 'right' or 'shown' → next one … → 'done'
  const startGame = useCallback(() => {
    const root = rootRef.current
    if (!root) return
    clearTimeout(trip.current)
    const queue = shuffle(findable(root, terms)).slice(0, ROUNDS)
    if (!queue.length) return
    holdUntil.current = 0
    setPinned(null)
    setSpot(null)
    setTarget(null)
    setMissing(null)
    setShowAll(false)
    setHover(null)
    setGame({ queue, i: 0, phase: 'ask', wrong: null, tries: 0, results: [] })
  }, [terms])

  const stopGame = useCallback(() => setGame(null), [])

  // End a round: outline the right piece and show its name.
  const settle = useCallback(
    (g, phase) => {
      const id = g.queue[g.i]
      const el = rootRef.current && elementFor(rootRef.current, terms, id)
      pointer.current = null
      if (el) {
        if (phase === 'shown') el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' })
        setHover({ id, el, path: pathOf(id) })
      }
      setLast({ id, el, path: pathOf(id) })
      progress.addFound(layer.category, id)
      setGame({ ...g, phase, wrong: null, results: [...g.results, { id, ok: phase === 'right' && g.tries === 0 }] })
    },
    [terms, layer.category],
  )

  const nextRound = useCallback(() => {
    const g = gameRef.current
    if (!g || g.phase === 'ask' || g.phase === 'done') return
    setHover(null)
    if (g.i + 1 < g.queue.length) return setGame({ ...g, i: g.i + 1, phase: 'ask', wrong: null, tries: 0 })
    progress.saveQuiz(`find:${layer.route}`, g.results.filter((r) => r.ok).length, g.queue.length)
    setGame({ ...g, phase: 'done' })
  }, [layer.route])

  const showAnswer = useCallback(() => {
    const g = gameRef.current
    if (g?.phase === 'ask') settle(g, 'shown')
  }, [settle])

  // Check a click (or Enter on a focused control) against the wanted part.
  const guess = useCallback(
    (hits) => {
      const g = gameRef.current
      if (!g || g.phase === 'done') return
      if (g.phase !== 'ask') return nextRound()
      if (isHit(hits, g.queue[g.i])) return settle(g, 'right')
      setGame({ ...g, wrong: hits[0]?.id ?? 'nothing', tries: g.tries + 1 })
    },
    [nextRound, settle],
  )

  useEffect(() => {
    if (!play) return
    // Wait for the screen to download, then a moment more for its skeletons.
    let id = setTimeout(function wait() {
      const ready = rootRef.current?.querySelector('[data-part]')
      id = ready ? setTimeout(startGame, 1500) : setTimeout(wait, 100)
    }, 0)
    return () => clearTimeout(id)
  }, [play, atKey, startGame])

  const inGame = Boolean(game)
  useEffect(() => {
    if (!inGame) return
    const onKey = (e) => e.key === 'Escape' && !e.target.closest?.('dialog') && setGame(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inGame])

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
      layer,
      goTo,
      missing,
      game,
      startGame,
      stopGame,
      nextRound,
      showAnswer,
      guessAt: (x, y) => guess(namedAt(rootRef.current, terms, x, y)),
      guessEl(el) {
        for (let node = el; node && node !== rootRef.current; node = node.parentElement) {
          const id = termIdOf(node, terms)
          if (id) return guess([{ id, area: 1 }])
        }
        guess([])
      },
      release: () => setSpot(null),
      track(x, y) {
        // Browsers also send a "move" when the page scrolls under a still mouse.
        const same = lastXY.current && lastXY.current.x === x && lastXY.current.y === y
        lastXY.current = { x, y }
        if (same || performance.now() < holdUntil.current) return
        if (gameRef.current && gameRef.current.phase !== 'ask') return // the answer stays outlined
        pointer.current = { x, y }
        update()
      },
      leave() {
        if (performance.now() < holdUntil.current || (gameRef.current && gameRef.current.phase !== 'ask')) return
        pointer.current = null
        setHover(null)
      },
      focusOn(el) {
        if (performance.now() < holdUntil.current || (gameRef.current && gameRef.current.phase !== 'ask')) return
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
    [terms, hover, last, pinned, showAll, update, tick, goTo, missing, game, guess, layer], // eslint-disable-line react-hooks/exhaustive-deps
  )

  const screen = useMemo(() => ({ target, spot }), [target, spot])

  return (
    <ScreenCtx.Provider value={screen}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </ScreenCtx.Provider>
  )
}

// The area whose contents can be inspected.
export function InspectArea({ children, className = '' }) {
  const ins = useInspector()
  // During the game the app itself must not react: a click is an answer.
  // "Capture" handlers run before the app's own, so we can stop the event here.
  const swallow = (e) => {
    e.preventDefault()
    e.stopPropagation()
  }
  const playing = ins.game && {
    onPointerDownCapture: (e) => {
      ins.track(e.clientX, e.clientY)
      e.stopPropagation()
    },
    onMouseDownCapture: swallow,
    onClickCapture: (e) => {
      swallow(e)
      if (e.detail > 0) ins.guessAt(e.clientX, e.clientY) // detail 0 = a click made by the keyboard, handled below
    },
    onKeyDownCapture: (e) => {
      if (e.key === 'Tab' || e.key === 'Escape') return
      swallow(e)
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) ins.guessEl(e.target)
    },
  }
  return (
    <div
      ref={ins.rootRef}
      className={`${className} ${ins.game?.phase === 'ask' ? 'finding' : ''}`}
      onClick={ins.release}
      {...playing}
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
  const { hover, terms, showAll, rootRef, game } = useInspector()
  const secret = game?.phase === 'ask' // the game: outline what is pointed at, but keep its name hidden
  const signRef = useRef(null)
  const postRef = useRef(null)
  const id = hover?.el?.isConnected ? hover.id : null

  useLayoutEffect(() => {
    if (!id || !signRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(postRef.current, { scaleY: 0 }, { scaleY: 1, duration: 0.12 })
      .fromTo(signRef.current, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.24 }, '-=0.02')
    return () => tl.kill()
  }, [id, secret])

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
      {!secret && <div className="fixed" style={{ ...anchor, top: above ? box.top - 3 : box.bottom + 3 }}>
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
      </div>}
    </div>,
    document.body,
  )
}
