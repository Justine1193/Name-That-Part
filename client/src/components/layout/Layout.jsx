// ─────────────────────────────────────────────────────────────────────────────
// Layout — the frame around every page. The top bar is a line map: the five
// layers of an app are five stops on one line, from the screen (Frontend) to
// where it runs (Hosting). The ring marks "you are here"; when you change
// layer, GSAP slides it along the line to the new stop.
// ─────────────────────────────────────────────────────────────────────────────
import { Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import gsap from 'gsap'
import { LAYERS, applyLineColors } from '../../layers/layers.js'
import Sep from './Sep.jsx'
import FindWord from './FindWord.jsx'
import { LoadingBlock } from './States.jsx'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Our own mark: one stop on a short stretch of line. On hover (or keyboard
// focus) the stop rides back along the line and settles again, like the
// preloader in index.html.
function Mark() {
  return (
    <svg viewBox="0 0 40 24" className="h-6 w-10" aria-hidden="true">
      <rect x="0" y="9" width="40" height="6" rx="3" className="fill-accent" />
      <circle className="mark-ring" cx="26" cy="12" r="8" fill="#fff" stroke="#14213d" strokeWidth="4" />
    </svg>
  )
}

function LineMap({ current }) {
  const wrapRef = useRef(null)
  const markerRef = useRef(null)
  const dots = useRef({})
  const placed = useRef(false)
  const trip = useRef(null) // the ring's current journey between stops

  // Move the "you are here" ring to the current stop.
  useLayoutEffect(() => {
    const wrap = wrapRef.current
    const marker = markerRef.current
    const place = (animate) => {
      const dot = current && dots.current[current.route]
      if (!dot) return gsap.set(marker, { autoAlpha: 0 })
      const a = wrap.getBoundingClientRect()
      const b = dot.getBoundingClientRect()
      const x = b.left + b.width / 2 - a.left
      const vars = { x, autoAlpha: 1, '--ring': current.color }
      // a resize or font load while the ring is travelling must not cut the trip short
      if (!animate && trip.current && trip.current.progress() < 1) return
      if (animate && placed.current && !reduceMotion()) trip.current = gsap.to(marker, { ...vars, duration: 0.7, ease: 'power3.inOut', overwrite: true })
      else gsap.set(marker, vars)
      placed.current = true
    }
    place(true)
    const observer = new ResizeObserver(() => place(false))
    observer.observe(wrap)
    document.fonts?.ready.then(() => place(false)) // labels change width once the font loads
    return () => observer.disconnect()
  }, [current])

  return (
    <nav aria-label="App layers" className="min-w-0 flex-1">
      <ol ref={wrapRef} className="relative flex items-start pt-3">
        {/* the line itself: one coloured stretch per layer */}
        <li aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[25px] flex h-2 overflow-hidden rounded-full">
          {LAYERS.map((l) => (
            <span key={l.route} className="flex-1" style={{ background: l.color }} />
          ))}
        </li>
        {LAYERS.map((l) => {
          const here = current?.route === l.route
          return (
            <li key={l.route} className="relative flex min-w-0 flex-1 justify-center">
              <NavLink
                to={`/learn/${l.route}`}
                aria-current={here ? 'page' : undefined}
                className="group flex flex-col items-center gap-1.5 rounded-md px-1 pb-1 outline-offset-2"
              >
                <span
                  ref={(el) => {
                    dots.current[l.route] = el
                  }}
                  className="relative z-10 mt-[5px] size-6 rounded-full border-[5px] border-ink bg-surface transition-transform duration-150 group-hover:scale-110"
                />
                <span className={`whitespace-nowrap text-[15px] leading-none ${here ? '-mx-10 block font-extrabold text-ink sm:mx-0' : 'hidden font-semibold text-mute group-hover:text-ink sm:block'}`}>
                  {l.short ?? l.title}
                </span>
              </NavLink>
            </li>
          )
        })}
        {/* "You are here": a bigger ring in the current line's colour */}
        <li aria-hidden="true" ref={markerRef} className="pointer-events-none invisible absolute left-0 top-3 z-20 -ml-[17px]">
          <span className="block size-[34px] rounded-full border-[6px] bg-surface shadow-[0_0_0_3px_#fff]" style={{ borderColor: 'var(--ring)' }} />
          <span className="absolute -top-[15px] left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[11px] sm:block font-extrabold uppercase tracking-[0.1em]" style={{ color: 'var(--ring)' }}>
            You are here
          </span>
        </li>
      </ol>
    </nav>
  )
}

// The maker's credit, at the bottom of every page.
const LINKS = [
  { label: 'GitHub', href: 'https://github.com/Justine1193', d: 'M8 1.5a6.5 6.5 0 0 0-2.06 12.67c.33.06.44-.14.44-.31v-1.1c-1.8.39-2.18-.87-2.18-.87-.3-.75-.72-.95-.72-.95-.6-.4.04-.4.04-.4.65.05 1 .67 1 .67.58 1 1.52.71 1.9.54.06-.42.22-.7.4-.87-1.44-.16-2.95-.72-2.95-3.2 0-.71.25-1.29.67-1.74-.07-.17-.29-.83.06-1.72 0 0 .55-.18 1.79.66a6.2 6.2 0 0 1 3.26 0c1.24-.84 1.79-.66 1.79-.66.35.9.13 1.55.06 1.72.42.45.67 1.03.67 1.74 0 2.49-1.52 3.04-2.96 3.2.23.2.44.6.44 1.2v1.78c0 .17.11.37.45.31A6.5 6.5 0 0 0 8 1.5z', fill: true },
  { label: 'Portfolio', href: 'https://jskportfolio.dev/', d: 'M8 1.75a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5zM1.75 8h12.5M8 1.75c1.7 1.7 2.5 3.8 2.5 6.25S9.7 12.55 8 14.25C6.3 12.55 5.5 10.45 5.5 8S6.3 3.45 8 1.75z' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rodriguezjustined/', d: 'M2.5 2.5h11v11h-11zM5 7v4.5M5 5.1v.1M7.5 11.5V7m0 2c0-1.2.8-2 1.8-2s1.7.7 1.7 2v2.5', boxed: true },
]

// The footer is the end of the line: the logo's line runs into a terminus
// stop (in the current line's colour), and the maker's links are listed like
// the connections on a station sign ("Change here for").
// On layer pages small screens have a card fixed to the bottom; leave room.
function SiteFooter({ roomForBar }) {
  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return (
    <footer className="bg-ink text-surface">
      {/* the line, ending at the terminus */}
      <div aria-hidden="true" className="relative h-1.5 bg-accent">
        <span className="absolute right-4 top-1/2 size-5 -translate-y-1/2 rounded-full border-[5px] border-accent bg-surface sm:right-6" />
      </div>
      <div className={`mx-auto max-w-[1700px] px-4 pt-8 sm:px-6 ${roomForBar ? 'pb-32 xl:pb-6' : 'pb-6'}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <svg viewBox="0 0 48 32" className="h-8 w-12 shrink-0" aria-hidden="true">
              <rect x="0" y="13" width="34" height="6" rx="3" className="fill-accent" />
              <rect x="40" y="6" width="5" height="20" rx="2.5" className="fill-accent" />
              <circle cx="30" cy="16" r="8" fill="#fff" stroke="#14213d" strokeWidth="4" />
            </svg>
            <div>
              <p className="text-[20px] font-extrabold leading-tight">
                Built by Jsk
              </p>
              <p className="mt-0.5 text-[15px] text-[#c9d1e0]">Thanks for riding the line.</p>
            </div>
          </div>

          <nav aria-label="Jsk elsewhere" className="flex flex-col gap-2.5 md:items-end">
            <p className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#c9d1e0]">Change here for</p>
            <ul className="flex flex-wrap gap-2">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-10 items-center gap-2 rounded-full border-2 border-white/25 pl-3 pr-3.5 text-[15px] font-extrabold text-surface transition-colors hover:border-surface hover:bg-surface hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <svg viewBox="0 0 16 16" className="size-4" fill={l.fill ? 'currentColor' : 'none'} stroke={l.fill ? 'none' : 'currentColor'} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={l.d} />
                    </svg>
                    {l.label}
                    <svg viewBox="0 0 16 16" className="size-3 opacity-60 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 11l6-6M6 5h5v5" />
                    </svg>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-7 flex items-center justify-between gap-4 border-t border-white/15 pt-4 text-[13px] text-[#c9d1e0]">
          <span>Name That Part<Sep />{new Date().getFullYear()}</span>
          <button type="button" onClick={toTop} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-semibold transition-colors hover:text-surface">
            Back to top
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" /></svg>
          </button>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()
  const current = LAYERS.find((l) => pathname.startsWith(`/learn/${l.route}`))

  // The whole page takes the current line's colour.
  useEffect(() => {
    if (current) applyLineColors(current)
  }, [current])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-ground">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-surface">
        <div className="mx-auto flex h-[84px] max-w-[1700px] items-center gap-2.5 px-3 sm:gap-5 sm:px-6 lg:gap-7">
          <Link to="/" className="mark-link flex shrink-0 items-center gap-2.5 rounded-md text-ink" aria-label="Name That Part, home">
            <Mark />
            <span className="hidden text-[20px] font-extrabold tracking-[-0.01em] xl:inline">Name That Part</span>
          </Link>
          <LineMap current={current} />
          <FindWord />
          <NavLink
            to="/extension"
            className={({ isActive }) =>
              `hidden shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-[15px] font-extrabold text-ink underline-offset-[6px] decoration-accent decoration-[3px] hover:underline md:inline-flex ${isActive ? 'underline' : ''}`
            }
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" />
            </svg>
            Extension
          </NavLink>
          <NavLink
            to="/quiz"
            className={({ isActive }) =>
              `shrink-0 rounded-full border-2 border-ink px-2.5 py-1.5 text-[13px] sm:px-4 sm:text-[15px] font-extrabold transition-colors ${isActive ? 'bg-ink text-surface' : 'text-ink hover:bg-ink hover:text-surface'}`
            }
          >
            Quiz
          </NavLink>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1700px] px-4 py-8 sm:px-6">
              <LoadingBlock height="h-[60vh]" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter roomForBar={!!current} />
    </div>
  )
}
