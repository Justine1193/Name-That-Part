// ─────────────────────────────────────────────────────────────────────────────
// MotionScreen — the Motion line's live screen: every animation term as a
// working effect. Tiles show the effect only; pointing at one names it (the
// tile is a data-part of its board). The small hint says how to trigger it.
// Boards and their words live in server/seed-data/motion.js.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { EASE, Panel, SmallButton, Tile, useReplay } from './kit.jsx'
import OneAtATime from '../../components/layout/OneAtATime.jsx'
import * as More from './MotionMore.jsx'
import './motion.css'

const Dot = ({ style, className = '' }) => <span className={`absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-ink ${className}`} style={style} />
const Track = ({ children }) => <div className="relative h-6 w-full"><span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-line" />{children}</div>

// ── Basics ───────────────────────────────────────────────────────────────────
function Basics() {
  return (
    <Panel slug="motion-basics" title="Motion basics" description="The words that describe any animation. Watch each one.">
      <Tile part="duration" hint="Watch">
        <div className="w-full">
          <Track><Dot className="m-loop" style={{ animation: 'm-across 1.2s ease-in-out infinite alternate' }} /></Track>
          <p className="mt-3 text-center font-mono text-[13px] text-ink-2">1200 ms</p>
        </div>
      </Tile>
      <Tile part="easing" hint="Watch">
        <div className="grid w-full gap-2">
          {[['linear', 'linear'], ['ease-out', 'cubic-bezier(.22,1,.36,1)'], ['ease-in-out', 'cubic-bezier(.65,0,.35,1)']].map(([name, curve]) => (
            <div key={name} className="flex items-center gap-3">
              <span className="w-20 shrink-0 font-mono text-[11px] text-mute">{name}</span>
              <Track><Dot className="m-loop" style={{ animation: `m-across 1.6s ${curve} infinite alternate` }} /></Track>
            </div>
          ))}
        </div>
      </Tile>
      <Tile part="delay" hint="Watch">
        <div className="grid w-full gap-3">
          <Track><Dot className="m-loop" style={{ animation: 'm-across-hold 2.2s ease-out infinite' }} /></Track>
          <Track><Dot className="m-loop bg-accent" style={{ animation: 'm-across-hold 2.2s ease-out 0.6s infinite' }} /></Track>
          <p className="text-center font-mono text-[13px] text-ink-2">+600 ms</p>
        </div>
      </Tile>
      <Tile part="keyframes" hint="Watch">
        <div className="w-full">
          <Track>
            {['0%', '50%', '100%'].map((at) => (
              <span key={at} className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-ink-2 bg-surface" style={{ left: at === '0%' ? 8 : at === '100%' ? 'calc(100% - 8px)' : '50%' }} />
            ))}
            <span className="m-loop absolute top-1/2 size-4 -translate-y-1/2" style={{ animation: 'm-keys 2s ease-in-out infinite alternate' }} />
          </Track>
          <div className="mt-2 flex justify-between font-mono text-[11px] text-mute"><span>0%</span><span>50%</span><span>100%</span></div>
        </div>
      </Tile>
      <Tile part="stagger" hint="Watch">
        <div className="flex h-16 items-end gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="m-loop block h-16 w-4 origin-bottom rounded-t bg-ink" style={{ animation: `m-rise 1.8s cubic-bezier(.22,1,.36,1) ${i * 0.12}s infinite` }} />
          ))}
        </div>
      </Tile>
      <Tile part="spring" hint="Watch">
        <div className="flex h-20 flex-col items-center justify-end">
          <span className="m-loop block size-8 rounded-full bg-accent" style={{ animation: 'm-spring 1.8s ease-out infinite' }} />
          <span className="mt-1 block h-1 w-16 rounded-full bg-line-strong" />
        </div>
      </Tile>
      <Tile part="loop" hint="Watch">
        <svg viewBox="0 0 48 48" className="m-loop size-14 text-ink" style={{ animation: 'm-spin 2s linear infinite' }} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
          <path d="M40 24a16 16 0 1 1-6-12.5" />
          <path d="M34 4v8h-8" />
        </svg>
      </Tile>
    </Panel>
  )
}

// ── Click & tap ──────────────────────────────────────────────────────────────
function useBursts() {
  const [items, setItems] = useState([])
  const add = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const item = { id: Math.random(), x: e.clientX - r.left, y: e.clientY - r.top }
    setItems((list) => [...list, item])
    setTimeout(() => setItems((list) => list.filter((i) => i.id !== item.id)), 600)
  }
  return [items, add]
}

function Ripple() {
  const [items, add] = useBursts()
  return (
    <button type="button" onPointerDown={add} className="relative overflow-hidden rounded-lg bg-ink px-6 py-3 text-[15px] font-extrabold text-surface">
      Click me
      {items.map((i) => (
        <span key={i.id} className="pointer-events-none absolute size-56 rounded-full bg-white" style={{ left: i.x, top: i.y, animation: 'm-ripple 500ms ease-out forwards' }} />
      ))}
    </button>
  )
}

function Spark() {
  const [items, add] = useBursts()
  return (
    <div onPointerDown={add} className="relative grid h-28 w-full cursor-pointer place-items-center rounded-md text-[13px] text-mute">
      Click anywhere here
      {items.map((i) => (
        <span key={i.id} className="pointer-events-none absolute" style={{ left: i.x, top: i.y }}>
          {Array.from({ length: 8 }, (_, n) => (
            <span key={n} className="absolute left-0 top-0 block h-0.5 w-2.5 origin-left rounded-full bg-accent" style={{ '--r': `${n * 45}deg`, animation: 'm-spark 450ms ease-out forwards' }} />
          ))}
        </span>
      ))}
    </div>
  )
}

function SuccessCheck() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const id = setTimeout(() => setDone(false), 1500)
    return () => clearTimeout(id)
  }, [done])
  return (
    <button type="button" onClick={() => setDone(true)} className={`grid h-11 w-32 place-items-center rounded-lg text-[15px] font-extrabold text-white transition-colors duration-300 ${done ? 'bg-ok' : 'bg-ink'}`}>
      {done ? (
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-label="Saved">
          <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" style={{ animation: 'm-draw 300ms ease-out both' }} />
        </svg>
      ) : 'Save'}
    </button>
  )
}

function ClickEffects() {
  return (
    <Panel slug="click-effects" title="Click & tap effects" description="Feedback that shows a press was felt. Click each one.">
      <Tile part="ripple" hint="Click"><Ripple /></Tile>
      <Tile part="click_spark" hint="Click"><Spark /></Tile>
      <Tile part="press_scale" hint="Press and hold">
        <button type="button" className="rounded-lg bg-ink px-6 py-3 text-[15px] font-extrabold text-surface transition-transform duration-100 active:scale-[0.94]">Press me</button>
      </Tile>
      <Tile part="success_check" hint="Click"><SuccessCheck /></Tile>
    </Panel>
  )
}

// ── Hover ────────────────────────────────────────────────────────────────────
function Magnet() {
  const [o, setO] = useState({ x: 0, y: 0 })
  return (
    <div
      className="grid size-40 place-items-center rounded-full"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height / 2)
        setO({ x: Math.max(-14, Math.min(14, dx * 0.3)), y: Math.max(-14, Math.min(14, dy * 0.3)) })
      }}
      onPointerLeave={() => setO({ x: 0, y: 0 })}
    >
      <span className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-extrabold text-surface transition-transform duration-200 ease-out" style={{ transform: `translate(${o.x}px, ${o.y}px)` }}>Come closer</span>
    </div>
  )
}

function Tilt() {
  const [t, setT] = useState({ x: 0, y: 0 })
  return (
    <div style={{ perspective: 600 }}>
      <div
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setT({ x: ((e.clientY - r.top) / r.height - 0.5) * -16, y: ((e.clientX - r.left) / r.width - 0.5) * 16 })
        }}
        onPointerLeave={() => setT({ x: 0, y: 0 })}
        className="h-24 w-40 rounded-lg border border-line-strong bg-surface p-3 shadow-[0_8px_20px_-10px_rgb(20_33_61/0.4)] transition-transform duration-150 ease-out"
        style={{ transform: `rotateX(${t.x}deg) rotateY(${t.y}deg)` }}
      >
        <span className="block h-3 w-16 rounded bg-ink" />
        <span className="mt-2 block h-2 w-24 rounded bg-fill" />
        <span className="mt-1.5 block h-2 w-20 rounded bg-fill" />
      </div>
    </div>
  )
}

function Spotlight() {
  const [p, setP] = useState(null)
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setP({ x: e.clientX - r.left, y: e.clientY - r.top })
      }}
      onPointerLeave={() => setP(null)}
      className="relative h-28 w-full overflow-hidden rounded-lg bg-ink"
    >
      {p && <span className="pointer-events-none absolute size-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.28),transparent_65%)]" style={{ left: p.x, top: p.y }} />}
      <span className="absolute bottom-3 left-3 h-2.5 w-24 rounded bg-white/25" />
    </div>
  )
}

function HoverEffects() {
  return (
    <Panel slug="hover-effects" title="Hover effects" description="What happens when the pointer rests on something. Move your pointer over each one.">
      <Tile part="hover_lift" hint="Hover">
        <div className="h-24 w-40 rounded-lg border border-line-strong bg-surface p-3 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1.5 hover:shadow-[0_14px_24px_-12px_rgb(20_33_61/0.45)]">
          <span className="block h-3 w-16 rounded bg-ink" />
          <span className="mt-2 block h-2 w-24 rounded bg-fill" />
        </div>
      </Tile>
      <Tile part="magnet" hint="Hover near the button"><Magnet /></Tile>
      <Tile part="tilt" hint="Move across the card"><Tilt /></Tile>
      <Tile part="glare" hint="Hover">
        <div className="group relative h-24 w-40 overflow-hidden rounded-lg bg-ink">
          <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full -skew-x-12 bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-[400%]" />
          <span className="absolute bottom-3 left-3 h-2.5 w-20 rounded bg-white/30" />
        </div>
      </Tile>
      <Tile part="underline" hint="Hover the link">
        <a href="#" onClick={(e) => e.preventDefault()} className="group relative text-[20px] font-extrabold text-ink">
          Read the guide
          <span className="absolute -bottom-1 left-0 h-0.5 w-full origin-left scale-x-0 bg-accent transition-transform duration-200 ease-out group-hover:scale-x-100" />
        </a>
      </Tile>
      <Tile part="spotlight" hint="Move across the card"><Spotlight /></Tile>
    </Panel>
  )
}

// ── Text ─────────────────────────────────────────────────────────────────────
function Typewriter() {
  const text = 'Ship it today.'
  const [count, setCount] = useState(0)
  useEffect(() => {
    const id = setTimeout(() => setCount((c) => (c > text.length + 12 ? 0 : c + 1)), 90)
    return () => clearTimeout(id)
  }, [count])
  return (
    <p className="font-mono text-[20px] font-medium text-ink">
      {text.slice(0, Math.min(count, text.length))}
      <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-0.5 bg-ink" style={{ animation: 'm-caret 1s steps(1) infinite' }} />
    </p>
  )
}

function CountUp() {
  const [value, setValue] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200)
      setValue(Math.round(1284 * (1 - (1 - t) ** 3)))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run])
  return (
    <button type="button" onClick={() => setRun((r) => r + 1)} className="text-center">
      <span className="block text-[40px] font-extrabold tabular-nums leading-none text-ink">{value.toLocaleString('en-US')}</span>
      <span className="mt-1 block text-[13px] text-mute">orders this week</span>
    </button>
  )
}

function SplitText() {
  const n = useReplay(3200)
  return (
    <p key={n} className="text-[24px] font-extrabold text-ink" aria-label="Hello there">
      {'Hello there'.split('').map((ch, i) => (
        <motion.span key={i} className="inline-block" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.04, duration: 0.4, ease: EASE }}>
          {ch === ' ' ? '\u00a0' : ch}
        </motion.span>
      ))}
    </p>
  )
}

function Scramble() {
  const target = 'DECODED'
  const [text, setText] = useState(target)
  const timer = useRef(null)
  const run = () => {
    clearInterval(timer.current)
    let frame = 0
    timer.current = setInterval(() => {
      frame += 1
      const solved = Math.floor(frame / 3)
      setText(target.split('').map((ch, i) => (i < solved ? ch : 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 34)])).join(''))
      if (solved >= target.length) clearInterval(timer.current)
    }, 30)
  }
  useEffect(() => () => clearInterval(timer.current), [])
  return <p onPointerEnter={run} className="cursor-default font-mono text-[24px] font-medium tracking-[0.1em] text-ink">{text}</p>
}

function RotatingWords() {
  const words = ['build', 'ship', 'grow']
  const n = useReplay(2000)
  return (
    <p className="flex items-center gap-2 text-[24px] font-extrabold leading-9 text-ink">
      Let’s
      <span className="relative inline-block h-9 w-[72px] overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={n % 3} className="absolute left-0 top-0 text-accent-soft" initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -28, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            {words[n % 3]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  )
}

function BlurIn() {
  const n = useReplay(3000)
  return (
    <motion.p key={n} className="text-[24px] font-extrabold text-ink" initial={{ filter: 'blur(8px)', opacity: 0 }} animate={{ filter: 'blur(0px)', opacity: 1 }} transition={{ duration: 0.6, ease: EASE }}>
      Into focus
    </motion.p>
  )
}

function TextAnimations() {
  return (
    <Panel slug="text-animations" title="Text animations" description="Ways words can appear, change and move.">
      <Tile part="typewriter" hint="Watch"><Typewriter /></Tile>
      <Tile part="count_up" hint="Click to replay"><CountUp /></Tile>
      <Tile part="shiny_text" hint="Watch">
        <p className="m-loop bg-[linear-gradient(110deg,#14213d_40%,#b9c1cc_50%,#14213d_60%)] bg-[length:250%_100%] bg-clip-text text-[24px] font-extrabold text-transparent" style={{ animation: 'm-shine 2.4s linear infinite' }}>
          New arrivals
        </p>
      </Tile>
      <Tile part="split_text" hint="Watch"><SplitText /></Tile>
      <Tile part="scramble" hint="Hover the text"><Scramble /></Tile>
      <Tile part="rotating_words" hint="Watch"><RotatingWords /></Tile>
      <Tile part="blur_in" hint="Watch"><BlurIn /></Tile>
      <More.MoreTextTiles />
    </Panel>
  )
}

// ── Scroll ───────────────────────────────────────────────────────────────────
const ScrollBox = ({ children, onScroll, boxRef, className = '' }) => (
  <div ref={boxRef} onScroll={onScroll} className={`relative h-[150px] w-full overflow-y-auto rounded-md border border-line-strong bg-surface ${className}`}>{children}</div>
)
const Lines = ({ n = 8 }) => Array.from({ length: n }, (_, i) => <div key={i} className="mx-3 my-2.5 h-3 rounded bg-fill" style={{ width: `${60 + ((i * 17) % 35)}%` }} />)

function Reveal() {
  const box = useRef(null)
  return (
    <ScrollBox boxRef={box}>
      <p className="px-3 pt-3 text-[13px] text-mute">Scroll down ↓</p>
      <div className="h-24" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div key={i} className="mx-3 mb-3 h-10 rounded-md bg-ink" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ root: box, amount: 0.6 }} transition={{ duration: 0.4, ease: EASE }} />
      ))}
    </ScrollBox>
  )
}

function Parallax() {
  const [y, setY] = useState(0)
  return (
    <ScrollBox onScroll={(e) => setY(e.currentTarget.scrollTop)}>
      <div className="relative h-[420px] overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[300px] bg-[radial-gradient(circle_at_30%_30%,#dfe8e6_0_22%,transparent_23%),radial-gradient(circle_at_75%_55%,#e6dff0_0_18%,transparent_19%)]" style={{ transform: `translateY(${y * 0.5}px)` }} />
        <div className="relative pt-16">
          <div className="mx-3 h-12 rounded-md bg-ink" />
          <div className="mx-3 mt-24 h-12 rounded-md bg-ink" />
        </div>
      </div>
    </ScrollBox>
  )
}

function Progress() {
  const [p, setP] = useState(0)
  return (
    <ScrollBox onScroll={(e) => { const b = e.currentTarget; setP(b.scrollTop / (b.scrollHeight - b.clientHeight)) }}>
      <div className="sticky top-0 z-10 h-1 bg-line"><div className="h-full bg-accent" style={{ width: `${p * 100}%` }} /></div>
      <Lines n={14} />
    </ScrollBox>
  )
}

function ScrollEffects() {
  return (
    <Panel slug="scroll-effects" title="Scroll effects" description="Motion driven by scrolling. Scroll inside each small window.">
      <Tile part="scroll_reveal" hint="Scroll inside"><Reveal /></Tile>
      <Tile part="parallax" hint="Scroll inside"><Parallax /></Tile>
      <Tile part="sticky" hint="Scroll inside">
        <ScrollBox>
          <div className="sticky top-0 z-10 border-b border-line bg-surface-3 px-3 py-1.5 font-mono text-[11px] text-ink">NAME · TOTAL</div>
          <Lines n={12} />
        </ScrollBox>
      </Tile>
      <Tile part="scroll_progress" hint="Scroll inside"><Progress /></Tile>
      <Tile part="marquee" hint="Hover to pause" className="sm:col-span-2 xl:col-span-2">
        <div className="group w-full overflow-hidden">
          <div className="m-loop flex w-max gap-10 group-hover:[animation-play-state:paused]" style={{ animation: 'm-marquee 14s linear infinite' }}>
            {[0, 1].map((copy) => ['Mori Ceramics', 'KANTO SUPPLY', 'lumen&co', 'Oak + Ash', 'Tindahan', 'Bright'].map((name) => (
              <span key={`${copy}${name}`} className="whitespace-nowrap text-[20px] font-extrabold text-ink-2/60">{name}</span>
            )))}
          </div>
        </div>
      </Tile>
    </Panel>
  )
}

// ── Loading ──────────────────────────────────────────────────────────────────
function LoadingAnimations() {
  return (
    <Panel slug="loading-animations" title="Loading animations" description="Motion that says “wait, something is happening”.">
      <Tile part="spinner" hint="Watch"><span className="m-loop block size-10 rounded-full border-4 border-line border-t-ink" style={{ animation: 'm-spin 0.8s linear infinite' }} /></Tile>
      <Tile part="skeleton_shimmer" hint="Watch">
        <div className="relative w-40 overflow-hidden rounded-lg bg-surface p-3">
          <div className="size-9 rounded-full bg-fill" />
          <div className="mt-2.5 h-2.5 w-full rounded bg-fill" />
          <div className="mt-1.5 h-2.5 w-2/3 rounded bg-fill" />
          <div className="sweep m-loop pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-ink/[0.08] to-transparent" />
        </div>
      </Tile>
      <Tile part="progress_bar" hint="Watch">
        <div className="h-2 w-44 overflow-hidden rounded-full bg-line"><div className="m-loop h-full rounded-full bg-ink" style={{ animation: 'm-fill 3s cubic-bezier(.22,1,.36,1) infinite' }} /></div>
      </Tile>
      <Tile part="typing_dots" hint="Watch">
        <div className="flex gap-1.5 rounded-full bg-surface px-4 py-3">
          {[0, 1, 2].map((i) => <span key={i} className="m-loop block size-2.5 rounded-full bg-ink" style={{ animation: `m-dot 1.2s ease-in-out ${i * 0.15}s infinite` }} />)}
        </div>
      </Tile>
      <Tile part="progress_ring" hint="Watch">
        <svg viewBox="0 0 44 44" className="size-16 -rotate-90" aria-hidden="true">
          <circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-line)" strokeWidth="4" />
          <circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" strokeDasharray="113" className="m-loop" style={{ animation: 'm-ring 3s cubic-bezier(.22,1,.36,1) infinite' }} />
        </svg>
      </Tile>
    </Panel>
  )
}

// ── Transitions ──────────────────────────────────────────────────────────────
const Slide = ({ n }) => (
  <div className="grid h-full w-full place-items-center rounded-md text-[20px] font-extrabold text-white" style={{ background: ['#14213d', '#3b4a66', '#5a6478'][n % 3] }}>{n % 3 + 1}</div>
)

function FadeDemo() {
  const [n, setN] = useState(0)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative h-20 w-40">
        <AnimatePresence initial={false}>
          <motion.div key={n} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}><Slide n={n} /></motion.div>
        </AnimatePresence>
      </div>
      <SmallButton onClick={() => setN((x) => x + 1)}>Next</SmallButton>
    </div>
  )
}

function SlideDemo() {
  const [n, setN] = useState(0)
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative h-20 w-40 overflow-hidden rounded-md">
        <AnimatePresence initial={false}>
          <motion.div key={n} className="absolute inset-0" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.35, ease: EASE }}><Slide n={n} /></motion.div>
        </AnimatePresence>
      </div>
      <SmallButton onClick={() => setN((x) => x + 1)}>Next</SmallButton>
    </div>
  )
}

function PopDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <SmallButton onClick={() => setOpen(true)}>Open</SmallButton>
      <AnimatePresence>
        {open && (
          <motion.div className="absolute inset-0 grid place-items-center bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div className="w-40 rounded-lg bg-surface p-3 text-[13px] text-ink" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
              <b className="font-extrabold">Delete file?</b>
              <span className="mt-1 block text-mute">Click to close</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function MorphDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative h-32 w-full" onClick={() => setOpen((o) => !o)}>
      {open ? (
        <motion.div layoutId="morph-card" className="absolute inset-0 cursor-pointer rounded-lg bg-ink p-3 text-white" transition={{ duration: 0.35, ease: EASE }}>
          <motion.div layoutId="morph-img" className="h-12 rounded bg-white/30" />
          <p className="mt-2 text-[13px] font-semibold">Desk lamp · $48</p>
        </motion.div>
      ) : (
        <motion.div layoutId="morph-card" className="absolute left-1/2 top-1/2 h-16 w-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-lg bg-ink p-1.5" transition={{ duration: 0.35, ease: EASE }}>
          <motion.div layoutId="morph-img" className="h-8 rounded bg-white/30" />
        </motion.div>
      )}
    </div>
  )
}

function DrawerDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <SmallButton onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Open cart'}</SmallButton>
      <AnimatePresence>
        {open && (
          <motion.div className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-ink bg-surface p-3" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.3, ease: EASE }}>
            <p className="text-[13px] font-extrabold text-ink">Cart</p>
            <div className="mt-2 h-2.5 rounded bg-fill" />
            <div className="mt-1.5 h-2.5 w-2/3 rounded bg-fill" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Transitions() {
  return (
    <Panel slug="transitions" title="Transitions" description="How one thing changes into another. Click each one.">
      <Tile part="fade" hint="Click Next"><FadeDemo /></Tile>
      <Tile part="slide" hint="Click Next"><SlideDemo /></Tile>
      <Tile part="pop" hint="Click Open"><PopDemo /></Tile>
      <Tile part="morph" hint="Click the card"><MorphDemo /></Tile>
      <Tile part="drawer" hint="Click Open cart"><DrawerDemo /></Tile>
    </Panel>
  )
}

// ── Cursor & background ──────────────────────────────────────────────────────
function Follower() {
  const x = useMotionValue(-40)
  const y = useMotionValue(-40)
  const sx = useSpring(x, { stiffness: 180, damping: 18 })
  const sy = useSpring(y, { stiffness: 180, damping: 18 })
  return (
    <div
      className="relative h-32 w-full cursor-none"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top) }}
      onPointerLeave={() => { x.set(-40); y.set(-40) }}
    >
      <motion.span className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent" style={{ left: sx, top: sy }} />
    </div>
  )
}

function Trail() {
  const [dots, setDots] = useState([])
  const last = useRef(0)
  return (
    <div
      className="relative h-32 w-full"
      onPointerMove={(e) => {
        const now = performance.now()
        if (now - last.current < 30) return
        last.current = now
        const r = e.currentTarget.getBoundingClientRect()
        const d = { id: now, x: e.clientX - r.left, y: e.clientY - r.top }
        setDots((list) => [...list.slice(-10), d])
        setTimeout(() => setDots((list) => list.filter((i) => i.id !== d.id)), 450)
      }}
    >
      {dots.map((d) => <span key={d.id} className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" style={{ left: d.x, top: d.y, animation: 'm-fade 450ms ease-out forwards' }} />)}
    </div>
  )
}

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({ left: (i * 37) % 100, top: (i * 53) % 100, size: 2 + (i % 3), dx: ((i % 5) - 2) * 6, dy: ((i % 7) - 3) * 5, dur: 5 + (i % 4) }))

function AmbientEffects() {
  return (
    <Panel slug="ambient-effects" title="Cursor & background effects" description="Decoration that moves on its own or follows the pointer. Use sparingly.">
      <Tile part="cursor_follower" hint="Move your pointer here"><Follower /></Tile>
      <Tile part="cursor_trail" hint="Move your pointer here"><Trail /></Tile>
      <Tile part="particles" hint="Watch">
        <div className="relative h-28 w-full overflow-hidden rounded-md bg-ink">
          {PARTICLES.map((p, i) => (
            <span key={i} className="m-loop absolute rounded-full bg-white/50" style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animation: `m-float ${p.dur}s ease-in-out infinite` }} />
          ))}
        </div>
      </Tile>
      <Tile part="aurora" hint="Watch">
        <div className="relative h-28 w-full overflow-hidden rounded-md bg-[#101a33]">
          {[['#0b8ea3', '-10%', '10%', '30px', '20px'], ['#7a3fb0', '45%', '-20%', '-40px', '30px'], ['#e3412b', '20%', '40%', '40px', '-20px']].map(([c, l, t, ax, ay]) => (
            <span key={c} className="m-loop absolute size-32 rounded-full opacity-60 blur-2xl" style={{ background: c, left: l, top: t, '--ax': ax, '--ay': ay, animation: 'm-aurora 7s ease-in-out infinite alternate' }} />
          ))}
        </div>
      </Tile>
    </Panel>
  )
}

// Every motion board, in reading order: the basics, then how things arrive,
// react, move with text and scroll, load, change and decorate.
const SECTIONS = [
  ['motion-basics', 'Basics', Basics],
  ['entrance-animations', 'Entrances', More.Entrances],
  ['click-effects', 'Click & tap', ClickEffects],
  ['micro-interactions', 'Micro-interactions', More.MicroInteractions],
  ['hover-effects', 'Hover', HoverEffects],
  ['card-image-effects', 'Cards & images', More.CardImageEffects],
  ['text-animations', 'Text', TextAnimations],
  ['scroll-effects', 'Scroll', ScrollEffects],
  ['navigation-motion', 'Navigation', More.NavigationMotion],
  ['loading-animations', 'Loading', LoadingAnimations],
  ['feedback-numbers', 'Numbers & feedback', More.FeedbackNumbers],
  ['transitions', 'Transitions', Transitions],
  ['ambient-effects', 'Cursor & background', AmbientEffects],
]

export const MOTION_BOARDS = SECTIONS.map(([slug]) => slug)

// One group at a time: the names on top pick a group, Previous / Next walk
// through them, so the view stays about one screen tall.
export default function MotionScreen() {
  return <OneAtATime label="Motion groups" items={SECTIONS.map(([slug, label, Section]) => ({ id: slug, label, render: () => <Section /> }))} />
}
