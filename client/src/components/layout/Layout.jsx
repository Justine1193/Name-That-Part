// ─────────────────────────────────────────────────────────────────────────────
// Layout — the frame around every page. The top bar is a line map: the five
// layers of an app are five stops on one line, from the screen (Frontend) to
// where it runs (Hosting). The ring marks "you are here"; when you change
// layer, GSAP slides it along the line to the new stop.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import gsap from 'gsap'
import { LAYERS, applyLineColors } from '../../layers/layers.js'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Our own mark: one stop on a short stretch of line.
function Mark() {
  return (
    <svg viewBox="0 0 40 24" className="h-6 w-10" aria-hidden="true">
      <rect x="0" y="9" width="40" height="6" rx="3" className="fill-accent" />
      <circle cx="26" cy="12" r="8" fill="#fff" stroke="#14213d" strokeWidth="4" />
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
            <li key={l.route} className="relative flex flex-1 justify-center">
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
                <span className={`whitespace-nowrap text-[15px] leading-none ${here ? 'block font-extrabold text-ink' : 'hidden font-semibold text-mute group-hover:text-ink sm:block'}`}>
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
        <div className="mx-auto flex h-[84px] max-w-[1700px] items-center gap-6 px-4 sm:gap-10 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-md text-ink" aria-label="Name That Part, home">
            <Mark />
            <span className="hidden text-[20px] font-extrabold tracking-[-0.01em] lg:inline">Name That Part</span>
          </Link>
          <LineMap current={current} />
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
              `shrink-0 rounded-full border-2 border-ink px-4 py-1.5 text-[15px] font-extrabold transition-colors ${isActive ? 'bg-ink text-surface' : 'text-ink hover:bg-ink hover:text-surface'}`
            }
          >
            Quiz
          </NavLink>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
