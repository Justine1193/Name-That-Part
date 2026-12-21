// ─────────────────────────────────────────────────────────────────────────────
// MotionMore — the second half of the Motion view: entrances,
// micro-interactions, cards & images, navigation, numbers & feedback, and
// four extra text effects shown in the Text group. Words: server/seed-data/motion.js. Shared bits: kit.jsx.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EASE, Panel, SmallButton, Tile, useReplay } from './kit.jsx'

// A drawn stand-in for a photo: sky, sun and two hills.
function Photo({ className = '', style }) {
  return (
    <div className={`relative overflow-hidden bg-[#cfe2e6] ${className}`} style={style}>
      <span className="absolute right-[18%] top-[18%] size-[22%] rounded-full bg-[#f4c96b]" />
      <span className="absolute -bottom-[30%] -left-[10%] h-[70%] w-[75%] rounded-[50%] bg-[#5f9c8a]" />
      <span className="absolute -bottom-[38%] right-[-15%] h-[75%] w-[80%] rounded-[50%] bg-[#3f7a6c]" />
    </div>
  )
}
const Card = ({ className = '' }) => (
  <div className={`h-20 w-32 rounded-lg border border-line-strong bg-surface p-2.5 shadow-[0_6px_14px_-8px_rgb(20_33_61/0.35)] ${className}`}>
    <span className="block h-2.5 w-14 rounded bg-ink" />
    <span className="mt-2 block h-2 w-20 rounded bg-fill" />
    <span className="mt-1.5 block h-2 w-16 rounded bg-fill" />
  </div>
)

// ── Entrances ────────────────────────────────────────────────────────────────
export function Entrances() {
  const n = useReplay(2600)
  const enter = (initial, extra = {}) => ({ initial, animate: { opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0 }, transition: { duration: 0.5, ease: EASE, ...extra } })
  return (
    <Panel slug="entrance-animations" title="Entrance animations" description="How things arrive on the screen the first time. Each one replays.">
      <Tile part="fade_up" hint="Watch"><motion.div key={n} {...enter({ opacity: 0, y: 18 })}><Card /></motion.div></Tile>
      <Tile part="slide_in" hint="Watch"><motion.div key={n} {...enter({ opacity: 0, x: -70 })}><Card /></motion.div></Tile>
      <Tile part="zoom_in" hint="Watch">
        <motion.span key={n} {...enter({ opacity: 0, scale: 0.6 })} className="grid size-16 place-items-center rounded-full bg-ok text-white">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </motion.span>
      </Tile>
      <Tile part="flip_in" hint="Watch">
        <div className="flex gap-2" style={{ perspective: 600 }}>
          {[0, 1, 2].map((i) => (
            <motion.span key={`${n}-${i}`} className="block size-12 origin-top rounded-md bg-ink" initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }} />
          ))}
        </div>
      </Tile>
      <Tile part="mask_reveal" hint="Watch">
        <motion.div key={n} initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}>
          <Photo className="h-24 w-40 rounded-lg" />
        </motion.div>
      </Tile>
      <Tile part="stroke_draw" hint="Watch">
        <svg viewBox="0 0 120 60" className="h-20 w-40 text-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <motion.path key={n} d="M6 46 C 26 6, 46 6, 60 30 S 94 54, 114 14" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'easeInOut' }} />
        </svg>
      </Tile>
    </Panel>
  )
}

// ── Micro-interactions ───────────────────────────────────────────────────────
function Like() {
  const [liked, setLiked] = useState(false)
  const [burst, setBurst] = useState(0)
  return (
    <button type="button" aria-pressed={liked} aria-label="Like" onClick={() => { setLiked(!liked); if (!liked) setBurst((b) => b + 1) }} className="relative grid size-16 place-items-center">
      <motion.svg key={`h${burst}`} viewBox="0 0 24 24" className="size-10" initial={{ scale: 1 }} animate={{ scale: liked ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.4 }} aria-hidden="true">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={liked ? '#d33f49' : 'none'} stroke={liked ? '#d33f49' : '#14213d'} strokeWidth="2" strokeLinejoin="round" />
      </motion.svg>
      {liked && burst > 0 && (
        <span key={`b${burst}`} className="pointer-events-none absolute left-1/2 top-1/2">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="absolute left-0 top-0 block size-1.5 origin-left rounded-full bg-[#d33f49]" style={{ '--r': `${i * 60}deg`, animation: 'm-spark 500ms ease-out forwards' }} />
          ))}
        </span>
      )}
    </button>
  )
}

function MenuMorph() {
  const [open, setOpen] = useState(false)
  const bar = 'absolute left-0 block h-[3px] w-8 rounded-full bg-ink transition-all duration-300'
  return (
    <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="relative h-8 w-8">
      <span className={bar} style={{ top: open ? 14 : 4, transform: open ? 'rotate(45deg)' : 'none' }} />
      <span className={bar} style={{ top: 14, opacity: open ? 0 : 1 }} />
      <span className={bar} style={{ top: open ? 14 : 24, transform: open ? 'rotate(-45deg)' : 'none' }} />
    </button>
  )
}

function Bell() {
  const [k, setK] = useState(0)
  return (
    <button type="button" aria-label="Notifications" onPointerEnter={() => setK((x) => x + 1)} onClick={() => setK((x) => x + 1)} className="grid size-16 place-items-center">
      <svg key={k} viewBox="0 0 24 24" className="size-10 origin-top text-ink" style={{ animation: k ? 'm-wiggle 500ms ease-in-out' : undefined }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />
      </svg>
    </button>
  )
}

function ShakeField() {
  const [k, setK] = useState(0)
  return (
    <div className="w-full max-w-[220px]">
      <input key={k} type="password" defaultValue="secret" aria-label="Password" readOnly className={`h-10 w-full rounded-lg border-2 bg-surface px-3 text-[15px] ${k ? 'border-bad' : 'border-line-strong'}`} style={{ animation: k ? 'm-shake 400ms ease-in-out' : undefined }} />
      <p className={`mt-1 h-4 text-[13px] text-bad ${k ? '' : 'invisible'}`}>Wrong password</p>
      <div className="mt-1"><SmallButton onClick={() => setK((x) => x + 1)}>Log in</SmallButton></div>
    </div>
  )
}

function CopyFeedback() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!shown) return
    const id = setTimeout(() => setShown(false), 1200)
    return () => clearTimeout(id)
  }, [shown])
  return (
    <div className="relative">
      <AnimatePresence>
        {shown && (
          <motion.span className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[13px] font-semibold text-surface" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            Copied
          </motion.span>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setShown(true)} className="flex items-center gap-2 rounded-lg border-2 border-ink bg-surface px-3 py-1.5 font-mono text-[13px] text-ink">
        npm install
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 009 2H3.5A1.5 1.5 0 002 3.5V9a1.5 1.5 0 001.5 1.5H5" /></svg>
      </button>
    </div>
  )
}

export function MicroInteractions() {
  return (
    <Panel slug="micro-interactions" title="Micro-interactions" description="Tiny animations on one control that make it feel alive. Try each one.">
      <Tile part="like_pop" hint="Click the heart"><Like /></Tile>
      <Tile part="menu_morph" hint="Click"><MenuMorph /></Tile>
      <Tile part="wiggle" hint="Hover or click"><Bell /></Tile>
      <Tile part="error_shake" hint="Click Log in"><ShakeField /></Tile>
      <Tile part="attention_pulse" hint="Watch">
        <span className="relative grid size-6 place-items-center">
          <span className="m-loop absolute inset-0 rounded-full bg-accent" style={{ animation: 'm-pulse-ring 2s ease-out infinite' }} />
          <span className="relative size-4 rounded-full bg-accent" />
        </span>
      </Tile>
      <Tile part="copy_feedback" hint="Click"><CopyFeedback /></Tile>
    </Panel>
  )
}

// ── Cards & images ───────────────────────────────────────────────────────────
function FlipCard() {
  const [back, setBack] = useState(false)
  return (
    <button type="button" aria-label="Flip the card" onClick={() => setBack(!back)} style={{ perspective: 800 }}>
      <motion.div className="relative h-24 w-40" style={{ transformStyle: 'preserve-3d' }} animate={{ rotateY: back ? 180 : 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <div className="absolute inset-0 grid place-items-center rounded-lg bg-ink text-[15px] font-extrabold text-surface" style={{ backfaceVisibility: 'hidden' }}>Pro plan</div>
        <div className="absolute inset-0 grid place-items-center rounded-lg border-2 border-ink bg-surface text-[13px] text-ink" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>Unlimited orders</div>
      </motion.div>
    </button>
  )
}

function BlurUp() {
  const [k, setK] = useState(0)
  return (
    <button type="button" aria-label="Load the image again" onClick={() => setK((x) => x + 1)}>
      <motion.div key={k} className="overflow-hidden rounded-lg" initial={{ filter: 'blur(14px)' }} animate={{ filter: 'blur(0px)' }} transition={{ duration: 0.5, delay: 0.7 }}>
        <Photo className="h-24 w-40" />
      </motion.div>
    </button>
  )
}

function CardStack() {
  const [order, setOrder] = useState([0, 1, 2])
  const colors = ['#14213d', '#3b4a66', '#5a6478']
  return (
    <button type="button" aria-label="Next card" onClick={() => setOrder(([first, ...rest]) => [...rest, first])} className="relative h-24 w-40">
      {order.map((card, pos) => (
        <motion.span
          key={card}
          className="absolute inset-0 rounded-lg"
          style={{ background: colors[card], zIndex: 3 - pos }}
          animate={{ y: pos * -8, scale: 1 - pos * 0.06 }}
          transition={{ duration: 0.4, ease: EASE }}
        />
      ))}
    </button>
  )
}

export function CardImageEffects() {
  return (
    <Panel slug="card-image-effects" title="Card & image effects" description="Motion for cards and pictures. Hover or click each one.">
      <Tile part="flip_card" hint="Click the card"><FlipCard /></Tile>
      <Tile part="image_zoom" hint="Hover">
        <div className="group h-24 w-40 overflow-hidden rounded-lg"><Photo className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110" /></div>
      </Tile>
      <Tile part="caption_reveal" hint="Hover">
        <div className="group relative h-24 w-40 overflow-hidden rounded-lg">
          <Photo className="h-full w-full" />
          <span className="absolute inset-x-0 bottom-0 translate-y-full bg-ink/80 px-2.5 py-1.5 text-[13px] font-semibold text-white transition-transform duration-300 ease-out group-hover:translate-y-0">Hill walk · $24</span>
        </div>
      </Tile>
      <Tile part="blur_up" hint="Click to load again"><BlurUp /></Tile>
      <Tile part="ken_burns" hint="Watch">
        <div className="h-24 w-40 overflow-hidden rounded-lg"><Photo className="m-loop h-full w-full" style={{ animation: 'm-kenburns 8s ease-in-out infinite alternate' }} /></div>
      </Tile>
      <Tile part="card_stack" hint="Click the cards"><CardStack /></Tile>
    </Panel>
  )
}

// ── Navigation ───────────────────────────────────────────────────────────────
function SlidingTabs() {
  const tabs = ['Profile', 'Billing', 'Team']
  const [on, setOn] = useState(0)
  return (
    <div className="flex border-b border-line">
      {tabs.map((t, i) => (
        <button key={t} type="button" onClick={() => setOn(i)} className={`relative px-3 py-2 text-[15px] font-semibold ${on === i ? 'text-ink' : 'text-mute'}`}>
          {t}
          {on === i && <motion.span layoutId="m-tab-line" className="absolute inset-x-1 -bottom-px h-0.5 bg-accent" transition={{ duration: 0.25, ease: EASE }} />}
        </button>
      ))}
    </div>
  )
}

function Unfold() {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative h-32 w-40">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-[13px] font-extrabold text-ink">
        Account
        <svg viewBox="0 0 16 16" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul className="absolute inset-x-0 top-10 origin-top rounded-lg border border-line-strong bg-surface p-1 text-[13px] text-ink" initial={{ scaleY: 0.85, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }} exit={{ scaleY: 0.9, opacity: 0 }} transition={{ duration: 0.18 }}>
            {['Profile', 'Settings', 'Log out'].map((t, i) => (
              <motion.li key={t} className="rounded px-2 py-1" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>{t}</motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function Staggered() {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative h-32 w-full max-w-[220px] overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="text-[13px] font-extrabold text-ink">Shopco</span>
        <SmallButton onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</SmallButton>
      </div>
      <AnimatePresence>
        {open && (
          <motion.ul className="px-3 py-1.5 text-[15px] font-extrabold text-ink" exit={{ opacity: 0 }}>
            {['Products', 'Orders', 'Customers'].map((t, i) => (
              <motion.li key={t} initial={{ x: -18, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.07, duration: 0.3, ease: EASE }}>{t}</motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function ShrinkHeader() {
  const [small, setSmall] = useState(false)
  return (
    <div onScroll={(e) => setSmall(e.currentTarget.scrollTop > 16)} className="relative h-[150px] w-full overflow-y-auto rounded-md border border-line-strong bg-surface">
      <div className={`sticky top-0 z-10 flex items-center border-b border-line bg-surface px-3 transition-all duration-200 ${small ? 'h-8' : 'h-14'}`}>
        <span className={`rounded-[3px] bg-ink transition-all duration-200 ${small ? 'size-3' : 'size-5'}`} />
        <span className={`ml-2 font-extrabold text-ink transition-all duration-200 ${small ? 'text-[13px]' : 'text-[16px]'}`}>Shopco</span>
      </div>
      {Array.from({ length: 10 }, (_, i) => <div key={i} className="mx-3 my-2.5 h-3 rounded bg-fill" />)}
    </div>
  )
}

function PillGlide() {
  const options = ['Day', 'Week', 'Month']
  const [on, setOn] = useState(1)
  return (
    <div className="flex rounded-full border-2 border-ink bg-surface p-1">
      {options.map((o, i) => (
        <button key={o} type="button" onClick={() => setOn(i)} className="relative rounded-full px-3.5 py-1 text-[13px] font-extrabold">
          {on === i && <motion.span layoutId="m-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
          <span className={`relative ${on === i ? 'text-surface' : 'text-ink'}`}>{o}</span>
        </button>
      ))}
    </div>
  )
}

export function NavigationMotion() {
  return (
    <Panel slug="navigation-motion" title="Navigation motion" description="Motion in menus, tabs and headers. Click or scroll each one.">
      <Tile part="sliding_indicator" hint="Click a tab"><SlidingTabs /></Tile>
      <Tile part="dropdown_unfold" hint="Click Account"><Unfold /></Tile>
      <Tile part="staggered_menu" hint="Click Menu"><Staggered /></Tile>
      <Tile part="header_shrink" hint="Scroll inside"><ShrinkHeader /></Tile>
      <Tile part="pill_glide" hint="Click an option"><PillGlide /></Tile>
    </Panel>
  )
}

// ── Numbers & feedback ───────────────────────────────────────────────────────
function Odometer() {
  const [value, setValue] = useState(4280)
  const digits = String(value).split('')
  return (
    <button type="button" onClick={() => setValue((v) => v + 37)} className="text-center" aria-label={`Total ${value}`}>
      <span className="flex font-mono text-[30px] font-medium leading-none text-ink" aria-hidden="true">
        ${digits.map((d, i) => (
          <span key={i} className="inline-block h-[1em] overflow-hidden">
            <span className="block transition-transform duration-300 ease-out" style={{ transform: `translateY(-${Number(d)}em)` }}>
              {'0123456789'.split('').map((n) => <span key={n} className="block h-[1em]">{n}</span>)}
            </span>
          </span>
        ))}
      </span>
      <span className="mt-2 block text-[13px] text-mute">Click to add an item</span>
    </button>
  )
}

function Stepper() {
  const [step, setStep] = useState(0)
  return (
    <div className="w-full max-w-[220px]">
      <div className="flex items-center">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`flex items-center ${i < 2 ? 'flex-1' : ''}`}>
            <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold transition-colors duration-300 ${i <= step ? 'bg-ink text-surface' : 'border-2 border-line-strong text-mute'}`}>{i + 1}</span>
            {i < 2 && <span className="mx-1 h-1 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full bg-ink transition-[width] duration-300" style={{ width: i < step ? '100%' : '0%' }} /></span>}
          </div>
        ))}
      </div>
      <div className="mt-3 text-center"><SmallButton onClick={() => setStep((s) => (s + 1) % 3)}>{step === 2 ? 'Start over' : 'Next step'}</SmallButton></div>
    </div>
  )
}

function ToastDemo() {
  const [k, setK] = useState(0)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!shown) return
    const id = setTimeout(() => setShown(false), 3000)
    return () => clearTimeout(id)
  }, [shown, k])
  return (
    <div className="relative h-32 w-full">
      <div className="pt-2 text-center"><SmallButton onClick={() => { setShown(true); setK((x) => x + 1) }}>Save</SmallButton></div>
      <AnimatePresence>
        {shown && (
          <motion.div key={k} className="absolute bottom-0 right-0 w-44 overflow-hidden rounded-lg bg-ink text-[13px] text-surface" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
            <p className="px-3 py-2">Changes saved.</p>
            <span className="block h-0.5 bg-white/60" style={{ animation: 'm-timer 3s linear forwards' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function BadgeBump() {
  const [count, setCount] = useState(2)
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)} className="relative" aria-label={`Cart, ${count} items`}>
      <svg viewBox="0 0 24 24" className="size-10 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 8H6.2M9 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01" /></svg>
      <motion.span key={count} className="absolute -right-2 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-extrabold text-on-accent" initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}>
        {count}
      </motion.span>
    </button>
  )
}

export function FeedbackNumbers() {
  const n = useReplay(3200)
  return (
    <Panel slug="feedback-numbers" title="Numbers & feedback" description="Motion that shows a value changed or something happened.">
      <Tile part="odometer" hint="Click"><Odometer /></Tile>
      <Tile part="bar_grow" hint="Watch">
        <div className="flex h-20 items-end gap-2">
          {[45, 70, 55, 90, 65].map((h, i) => (
            <motion.span key={`${n}-${i}`} className="block w-5 origin-bottom rounded-t bg-ink" style={{ height: `${h}%` }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, ease: EASE, delay: i * 0.06 }} />
          ))}
        </div>
      </Tile>
      <Tile part="stepper_progress" hint="Click Next step"><Stepper /></Tile>
      <Tile part="toast_slide" hint="Click Save"><ToastDemo /></Tile>
      <Tile part="badge_bump" hint="Click the cart"><BadgeBump /></Tile>
      <Tile part="live_dot" hint="Watch">
        <span className="flex items-center gap-2 text-[15px] font-extrabold text-ink">
          <span className="relative grid size-3 place-items-center">
            <span className="m-loop absolute inset-0 rounded-full bg-ok" style={{ animation: 'm-pulse-ring 1.5s ease-out infinite' }} />
            <span className="relative size-2.5 rounded-full bg-ok" />
          </span>
          Live
        </span>
      </Tile>
    </Panel>
  )
}

// ── More text ────────────────────────────────────────────────────────────────
// Four more text effects, shown inside the Text group (text-animations board).
export function MoreTextTiles() {
  const n = useReplay(3000)
  return (
    <>
      <Tile part="marker_highlight" hint="Watch">
        <p className="text-[24px] font-extrabold text-ink">
          Start for{' '}
          <motion.span key={n} className="bg-no-repeat px-1 [background-image:linear-gradient(#f4dd6b,#f4dd6b)] [background-position:0_85%]" initial={{ backgroundSize: '0% 45%' }} animate={{ backgroundSize: '100% 45%' }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}>
            free
          </motion.span>
        </p>
      </Tile>
      <Tile part="wave_text" hint="Watch">
        <p className="text-[24px] font-extrabold text-ink" aria-label="Loading">
          {'Loading'.split('').map((ch, i) => (
            <span key={i} className="m-loop inline-block" style={{ animation: `m-wave 1.2s ease-in-out ${i * 0.08}s infinite` }} aria-hidden="true">{ch}</span>
          ))}
        </p>
      </Tile>
      <Tile part="glitch_text" hint="Watch">
        <p className="relative text-[30px] font-extrabold text-ink" aria-label="404">
          <span aria-hidden="true">404</span>
          <span aria-hidden="true" className="m-loop absolute inset-0 text-[#e3412b] mix-blend-multiply" style={{ animation: 'm-glitch-a 3s steps(1) infinite' }}>404</span>
          <span aria-hidden="true" className="m-loop absolute inset-0 text-[#0b8ea3] mix-blend-multiply" style={{ animation: 'm-glitch-b 3s steps(1) infinite' }}>404</span>
        </p>
      </Tile>
      <Tile part="tracking_in" hint="Watch">
        <motion.p key={n} className="text-[24px] font-extrabold text-ink" initial={{ letterSpacing: '0.5em', opacity: 0 }} animate={{ letterSpacing: '0em', opacity: 1 }} transition={{ duration: 0.7, ease: EASE }}>
          SHOPCO
        </motion.p>
      </Tile>
    </>
  )
}
