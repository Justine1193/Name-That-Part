// ─────────────────────────────────────────────────────────────────────────────
// LandingPage — the Design line's live screen: Shopco's own marketing website.
// Every section is a Design board, so hovering names it (Hero, Pricing…), and
// the invisible layout (container, padding, grid, gutters, the fold) has names
// too. Two switches sit above it:
//   Desktop / Phone   changes the window width, so you see it reflow
//   Layout guides     shows the invisible structure in the line's colour
// ─────────────────────────────────────────────────────────────────────────────
import { useRef, useState } from 'react'
import { useGoTo } from '../../components/inspector/index.js'
import { Faq, FeatureGrid, FinalCta, Hero, Pricing, SiteFooter, SocialProof, Testimonial } from './sections.jsx'

function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex items-center gap-2 rounded-lg px-1 text-[13px] font-semibold text-ink-2 hover:text-ink"
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-line-strong'}`}>
        <span className={`absolute top-[3px] size-[14px] rounded-full bg-white shadow transition-[left] duration-150 ${on ? 'left-[19px]' : 'left-[3px]'}`} />
      </span>
      {label}
    </button>
  )
}

export default function LandingPage() {
  const [device, setDevice] = useState('desktop')
  const [guides, setGuides] = useState(false)
  // The container, grid and sections are invisible until the guides are on.
  useGoTo((board) => {
    setDevice('desktop')
    if (board === 'page-layout') setGuides(true)
  })
  const frameRef = useRef(null)
  const emailRef = useRef(null)

  const go = (id) => frameRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const start = () => {
    go('lp-start')
    setTimeout(() => emailRef.current?.focus({ preventScroll: true }), 450)
  }
  // Where a laptop screen ends before you scroll (768 px tall, minus the
  // browser's own bars). On a phone the screen is taller and narrower.
  const fold = device === 'phone' ? 700 : 640

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
        <Switch on={guides} onChange={setGuides} label="Layout guides" />
        <div className="flex shrink-0 rounded-lg border border-line-strong p-0.5" role="group" aria-label="Screen size">
          {['desktop', 'phone'].map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={`rounded-md px-2.5 py-1 text-[13px] capitalize ${device === d ? 'bg-ink text-ground' : 'text-ink-2 hover:text-ink'}`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className={`mx-auto transition-[max-width] duration-300 ${device === 'phone' ? 'max-w-[390px]' : 'max-w-[1400px]'}`}>
        <div ref={frameRef} className="@container relative flex h-[min(860px,calc(100dvh-170px))] min-h-[520px] scroll-mt-28 flex-col overflow-clip rounded-xl border-2 border-ink bg-surface">
          <div className="flex h-9 items-center gap-2 border-b border-line bg-surface px-3" aria-hidden="true">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
            </span>
            <span className="mx-auto w-full max-w-xs truncate rounded-md bg-ground px-3 py-0.5 text-center font-mono text-[11px] text-mute">shopco.com</span>
          </div>

          {/* the page scrolls inside its window, like a real browser tab */}
          <div className="relative min-h-0 flex-1 overflow-y-auto">
            {/* The fold: what shows before anyone scrolls. */}
            {guides && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-accent" style={{ top: fold }} />}
            <span
              data-board="page-layout"
              data-part="fold"
              className="absolute right-2 z-10 -translate-y-1/2 rounded-[4px] border border-accent/60 bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent-soft"
              style={{ top: fold }}
            >
              fold ↑ {fold} px
            </span>

            <header className="flex h-16 items-center justify-between gap-4 border-b border-line px-6">
              <a href="#" onClick={(e) => { e.preventDefault(); go('lp-top') }} className="flex items-center gap-2 text-[17px] font-bold text-ink">
                <span className="size-3.5 rotate-45 rounded-[3px] bg-ink" aria-hidden="true" />
                Shopco
              </a>
              <nav aria-label="Shopco site" className="hidden items-center gap-6 text-[14px] text-ink-2 @3xl:flex">
                {[['Features', 'lp-features'], ['Pricing', 'lp-pricing'], ['FAQ', 'lp-faq']].map(([label, id]) => (
                  <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id) }} className="hover:text-ink">{label}</a>
                ))}
              </nav>
              <div className="flex items-center gap-3">
                <a href="#" onClick={(e) => e.preventDefault()} className="hidden text-[14px] font-semibold text-ink @md:inline">Log in</a>
                <button type="button" onClick={start} className="h-9 rounded-lg bg-shop px-4 text-[14px] font-semibold text-white hover:bg-shop-hover">Start free</button>
              </div>
            </header>

            <Hero guides={guides} onStart={start} />
            <SocialProof guides={guides} />
            <FeatureGrid guides={guides} />
            <Testimonial guides={guides} />
            <Pricing guides={guides} />
            <Faq guides={guides} />
            <FinalCta guides={guides} inputRef={emailRef} />
            <SiteFooter />
          </div>
        </div>
      </div>
    </div>
  )
}
