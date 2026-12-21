// ExtensionDemo — the browser extension at work, as a short loop: a pointer
// visits parts of an ordinary website and the extension's sign names each
// one, with its code name underneath. Then it pins the last part: the card
// slides in with "In the code" and the pointer copies the prompt for an AI
// agent. Used on the Extension page and the start page. Reduced motion: it
// shows the pinned card, still.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Stage from './board/Stage.jsx'

const RED = '#e3412b'
const PINK = '#c42e7a'
const NAVY = '#14213d'

// The website is drawn at 520 × 320 and scaled to fit (see Stage), so these
// boxes [x, y, w, h] in px always sit exactly on their parts.
const W = 520
const H = 320
// `css` and `comp` are the code line under the name: where the part lives.
const CTA = { name: 'Primary CTA', quote: 'Sign up', code: 'V-10', color: PINK, box: [392, 18, 98, 38], below: true, right: true, guess: true, css: 'a.btn-primary', comp: '<Header> › <Button>' }
const STOPS = [
  { name: 'Logo', code: 'F-59', color: RED, box: [20, 18, 40, 40], below: true, css: 'a.logo', comp: '<Header>', ms: 2000 },
  { name: 'Active link', quote: 'Home', code: 'F-61', color: RED, box: [172, 24, 52, 30], below: true, css: 'a[href="/"]', comp: '<NavLink>', ms: 2000 },
  { name: 'Card', quote: 'Desk lamp', color: NAVY, box: [20, 104, 160, 196], guess: true, css: 'article.product-card', comp: '<ProductCard>', ms: 2000 },
  { ...CTA, ms: 1900 },
  // pinned: the card slides in, then the pointer clicks Copy
  { ...CTA, pinned: true, ms: 1500 },
  { ...CTA, pinned: true, copied: true, ms: 2600 },
]
const PINNED = 4
// where the pointer goes to press Copy (inside the card, see below)
const COPY_AT = [465, 267]

const EASE = [0.65, 0, 0.35, 1]

export default function ExtensionDemo({ caption = true }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce) return undefined
    const id = setTimeout(() => setI((n) => (n + 1) % STOPS.length), STOPS[i].ms)
    return () => clearTimeout(id)
  }, [reduce, i])
  // Reduced motion: one still frame that shows everything.
  const stop = reduce ? STOPS[PINNED] : STOPS[i]
  const [x, y, w, h] = stop.box
  const move = { duration: reduce ? 0 : 0.6, ease: EASE }
  const pointer = stop.copied ? { left: COPY_AT[0], top: COPY_AT[1] } : { left: x + w * 0.55, top: y + h * 0.45 }
  const signKey = stop.pinned ? PINNED : i

  return (
    <figure className="min-w-0">
      <div aria-hidden="true" className="overflow-hidden rounded-xl border-2 border-ink bg-surface shadow-[0_10px_30px_rgb(20_33_61/0.12)]">
        {/* the browser's own bar, with the extension's button switched on */}
        <div className="flex items-center gap-1.5 border-b-2 border-ink bg-surface-3 px-3 py-2">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="ml-3 truncate rounded-full bg-surface px-3 py-0.5 font-mono text-[11px] text-mute">any-website.com</span>
          <span className="relative ml-auto grid size-6 place-items-center rounded-[5px] bg-ink">
            <svg viewBox="0 0 40 24" className="w-4"><rect y="9" width="40" height="6" rx="3" fill={RED} /><circle cx="26" cy="12" r="7" fill="#fff" /></svg>
            <span className="absolute -bottom-1.5 -right-2 rounded-[3px] px-1 text-[8px] font-extrabold leading-tight text-white" style={{ background: RED }}>ON</span>
          </span>
        </div>

        {/* an ordinary website, drawn at a fixed size and scaled to fit */}
        <Stage width={W} height={H} maxScale={1.2}>
          <div className="relative h-full w-full bg-surface">
            <span className="absolute size-7 rounded-full bg-[#1f5fd6]" style={{ left: 26, top: 24 }} />
            <div className="absolute flex gap-6 text-[15px] text-ink-2" style={{ left: 180, top: 28 }}>
              <span className="font-semibold text-ink">Home</span>
              <span>Shop</span>
              <span>Help</span>
            </div>
            <span className="absolute rounded-full bg-[#1f5fd6] px-4 py-1.5 text-[15px] font-semibold text-white" style={{ left: 398, top: 22 }}>Sign up</span>
            <span className="absolute inset-x-0 border-t border-line" style={{ top: 80 }} />
            {[26, 186, 346].map((left, n) => (
              <div key={left} className="absolute rounded-lg border border-line p-3" style={{ left, top: 110, width: 148, height: 184 }}>
                <div className="h-20 rounded bg-fill" />
                <p className="mt-2.5 text-[13px] font-semibold text-ink">{['Desk lamp', 'Clay mug', 'Linen throw'][n]}</p>
                <div className="mt-1.5 h-2 w-2/3 rounded bg-fill" />
                <div className="mt-1.5 h-2 w-1/2 rounded bg-fill" />
              </div>
            ))}

            {/* the extension: outline, sign, pointer */}
            <motion.div
              className="pointer-events-none absolute rounded-[6px]"
              initial={false}
              animate={{ left: x - 3, top: y - 3, width: w + 6, height: h + 6 }}
              transition={move}
              style={{ outline: `3px ${stop.guess ? 'dashed' : 'solid'} ${stop.color}` }}
            />
            <motion.div
              className="pointer-events-none absolute z-10"
              initial={false}
              animate={{ left: stop.right ? x + w + 3 : x - 3, top: stop.below ? y + h + 9 : y - 9 }}
              transition={move}
            >
              <motion.span
                key={signKey}
                className={`absolute flex flex-col gap-px whitespace-nowrap rounded-[6px] py-1 pl-2.5 pr-1.5 text-white shadow-[0_4px_10px_rgb(20_33_61/0.22)] ${stop.below ? 'top-0' : 'bottom-0'} ${stop.right ? 'right-0 items-end' : 'left-0 items-start'}`}
                style={{ background: stop.color }}
                initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.3, delay: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="flex items-center gap-1.5">
                  <span className="text-[15px] font-extrabold leading-tight">{stop.name}</span>
                  {stop.quote && <span className="text-[13px] font-semibold opacity-90">“{stop.quote}”</span>}
                  {stop.code && <span className="rounded-[3px] bg-white px-1.5 font-mono text-[11px] font-medium" style={{ color: stop.color }}>{stop.code}</span>}
                  {stop.guess && <span className="rounded-[3px] border border-dashed border-white/85 px-1.5 text-[11px] font-semibold">guess</span>}
                </span>
                {/* the code name: where this part lives in the code */}
                <span className="font-mono text-[11px] font-medium leading-tight opacity-90">
                  {stop.css}<span className="ml-2 opacity-80">{stop.comp}</span>
                </span>
              </motion.span>
            </motion.div>
            {/* pinned: the extension's card, with where the part lives in the code */}
            <AnimatePresence>
              {stop.pinned && (
                <motion.div
                  key="card"
                  className="absolute z-10 overflow-hidden rounded-lg border-2 border-ink bg-surface pb-2 shadow-[0_10px_24px_rgb(20_33_61/0.22)]"
                  style={{ left: 268, top: 118, width: 240 }}
                  initial={reduce ? false : { x: 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 40, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center gap-1.5 bg-ink px-2.5 py-1.5 text-white">
                    <span className="grid size-4 place-items-center rounded-full text-[9px] font-extrabold" style={{ background: PINK }}>V</span>
                    <span className="text-[11px] font-bold">Name That Part</span>
                    <span className="ml-auto rounded-[3px] px-1 text-[8px] font-extrabold tracking-wider" style={{ background: PINK }}>PINNED</span>
                  </div>
                  <div className="px-2.5 pt-2">
                    <p className="text-[15px] font-extrabold leading-tight text-ink">Primary CTA <span className="text-[11px] font-semibold text-mute">“Sign up”</span></p>
                    <div className="mt-1.5 rounded-[5px] border border-line bg-surface-3 px-2 py-1.5 font-mono text-[10px] leading-snug text-ink">
                      <p className="mb-0.5 font-sans text-[9px] font-extrabold uppercase tracking-wider text-mute">In the code</p>
                      <p><span className="text-mute">Selector</span> header a.btn-primary</p>
                      <p><span className="text-mute">Component</span> Header › Button</p>
                      <p className="truncate"><span className="text-mute">File</span> src/components/Header.jsx:24</p>
                    </div>
                    <div className="mt-1.5 rounded-[5px] px-2 py-1.5" style={{ background: '#fbe9f2' }}>
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] font-extrabold uppercase tracking-wider text-ink">Tell your agent</p>
                        <motion.span
                          data-copy className="rounded-[4px] border-[1.5px] border-ink px-1.5 text-[10px] font-bold"
                          animate={stop.copied ? { backgroundColor: NAVY, color: '#fff', scale: [1, 0.9, 1] } : { backgroundColor: '#fff', color: NAVY, scale: 1 }}
                          transition={{ duration: 0.25 }}
                        >
                          {stop.copied ? 'Copied ✓' : 'Copy'}
                        </motion.span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-[9.5px] leading-snug text-ink-2">Part: Primary CTA (V-10) · Selector: header a.btn-primary · Component: Header › Button</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {/* "P" pressed to pin */}
            <AnimatePresence>
              {stop.pinned && !stop.copied && !reduce && (
                <motion.span
                  key="p"
                  className="absolute z-20 rounded-[4px] border-2 border-ink bg-surface px-1.5 font-mono text-[13px] font-bold text-ink shadow-[0_2px_0_#14213d]"
                  style={{ left: 368, top: 27 }}
                  initial={{ y: -6, opacity: 0 }}
                  animate={{ y: [0, 2, 0], opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  P
                </motion.span>
              )}
            </AnimatePresence>
            <motion.svg
              viewBox="0 0 16 20"
              className="pointer-events-none absolute z-20 size-6 drop-shadow-[0_2px_2px_rgb(20_33_61/0.3)]"
              initial={false}
              animate={pointer}
              transition={move}
            >
              <path d="M1 1l13 9-6 1.2 3.4 6.6-2.6 1.3L5.4 12.4 1 16.5z" fill="#fff" stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
            </motion.svg>
          </div>
        </Stage>
      </div>
      {caption && <figcaption className="mt-2 text-[13px] text-mute">The extension on an ordinary website: point at anything to see its name and where it lives in the code, then press P to copy it all for your AI agent.</figcaption>}
    </figure>
  )
}
