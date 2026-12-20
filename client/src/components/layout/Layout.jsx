// The frame around every page: the top bar with the five layers, then the page.
import { Link, NavLink, Outlet } from 'react-router'
import { LAYERS } from '../../layers/layers.js'

export default function Layout() {
  const tab = ({ isActive }) =>
    `shrink-0 rounded-md px-3 py-1.5 text-[14px] transition-colors ${isActive ? 'bg-white/[0.08] text-paper' : 'text-mute hover:text-paper'}`

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-ink-950">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-ink-950/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1700px] items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 text-paper" aria-label="Name That Part, home">
            <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
              <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="none" stroke="#262b33" />
              <path d="M7 23 L16.5 13.5" stroke="#ff7a1a" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="20.5" cy="10" r="4.5" fill="#ffd23f" />
            </svg>
            <span className="hidden text-[15px] font-semibold tracking-tight md:inline">Name That Part</span>
          </Link>
          <nav aria-label="App layers" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {LAYERS.map((l) => (
              <NavLink key={l.route} to={`/learn/${l.route}`} className={tab}>
                {l.title}
              </NavLink>
            ))}
          </nav>
          <NavLink to="/quiz" className={({ isActive }) => `shrink-0 rounded-md border px-3 py-1.5 text-[13.5px] ${isActive ? 'border-hot bg-hot text-ink-950' : 'border-hot/50 text-hot hover:bg-hot/10'}`}>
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
