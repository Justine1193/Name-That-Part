// ─────────────────────────────────────────────────────────────────────────────
// DetailsPanel — the station board next to the app. A navy name board shows
// what you are pointing at and its stop code; below it, what it means and the
// instruction to copy. Examples and the other parts wait behind "show more".
// Desktop: a sticky column on the right. Small screens: a bar at the bottom.
// When the name changes, its letters flip in like a departure board (GSAP).
// ─────────────────────────────────────────────────────────────────────────────
import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import CopyButton from '../board/CopyButton.jsx'
import { useInspector } from './Inspector.jsx'
import Sep from '../layout/Sep.jsx'
import GamePanel from './GamePanel.jsx'
import { termLink } from '../../layers/layers.js'

// The name, one span per letter, so the letters can flip in one after another.
function FlapName({ text, className }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letters = ref.current.querySelectorAll('[data-l]')
    const tween = gsap.fromTo(
      letters,
      { rotationX: -90, opacity: 0 },
      { rotationX: 0, opacity: 1, duration: 0.32, ease: 'power3.out', stagger: { each: 0.014, from: 'start' } },
    )
    return () => tween.kill()
  }, [text])
  return (
    <h2 ref={ref} className={className} aria-label={text} style={{ perspective: 600 }}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap" aria-hidden="true">
          {[...word].map((ch, i) => (
            <span key={i} data-l="" className="inline-block origin-top">
              {ch}
            </span>
          ))}
          {'\u00a0'}
        </span>
      ))}
    </h2>
  )
}

// A quiet "show more" row: a drawn chevron that turns when open.
function More({ summary, children }) {
  return (
    <details className="group mt-4 border-t border-line pt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md py-1 text-[15px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
        {summary}
        <svg viewBox="0 0 16 16" className="size-4 shrink-0 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </summary>
      <div className="pb-1 pt-2.5">{children}</div>
    </details>
  )
}

function Board({ info, pinned }) {
  const { part, board } = info
  return (
    <div className="border-b-[8px] border-accent bg-ink px-6 pb-5 pt-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <FlapName key={info.id} text={info.term} className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em]" />
        {info.code && <span className="mt-1.5 shrink-0 rounded-[4px] bg-accent px-2 py-0.5 font-mono text-[13px] font-medium text-on-accent">{info.code}</span>}
      </div>
      <p className="mt-1.5 text-[15px] text-[#c9d1e0]">
        {part ? <>Part of the {board.title}</> : <>A whole component<Sep />{board.parts.length} parts</>}
        {pinned && <span className="ml-2 rounded-[3px] bg-white/15 px-1.5 py-px text-[13px] font-semibold text-white">Pinned</span>}
      </p>
    </div>
  )
}

// What a beginner needs first: what it is and what to say. Everything else
// (examples, the other parts) waits behind a "show more" row.
function Body({ info, onPick, showAll, setShowAll, missing }) {
  const { board, part } = info
  return (
    <div className="px-6 py-5">
      <p className="text-[16px] leading-relaxed text-ink">{part ? part.definition : board.description}</p>
      {missing && <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-[15px] leading-relaxed text-ink-2">This part is not on the screen right now. Some parts only show on a bigger screen.</p>}

      {part && (
        <div className="mt-5 rounded-lg bg-card px-4 pb-3.5 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">Tell your agent</h3>
            <CopyButton text={part.tellYourAgent} className="-mr-2 border-2 border-ink bg-surface text-ink hover:bg-ink hover:text-surface" />
          </div>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{part.tellYourAgent}</p>
        </div>
      )}

      {part && (
        <More summary="Vague vs precise">
          <dl className="grid gap-2.5 text-[15px] leading-snug">
            <div className="flex gap-3">
              <dt className="mt-px w-[68px] shrink-0 self-start rounded-[4px] bg-bad/10 py-0.5 text-center text-[11px] font-extrabold uppercase tracking-[0.06em] text-bad">Vague</dt>
              <dd className="text-ink-2">“{part.vagueExample}”</dd>
            </div>
            <div className="flex gap-3">
              <dt className="mt-px w-[68px] shrink-0 self-start rounded-[4px] bg-ok/10 py-0.5 text-center text-[11px] font-extrabold uppercase tracking-[0.06em] text-ok">Precise</dt>
              <dd className="text-ink">“{part.preciseExample}”</dd>
            </div>
          </dl>
          {part.measurementLabel && <p className="mt-3 text-[13px] text-ink-2">Typical size: <span className="font-mono">{part.measurementLabel}</span></p>}
        </More>
      )}

      <More summary={`All ${board.parts.length} parts of the ${board.title}`}>
        <ul className="grid gap-0.5">
          {board.parts.map((p) => {
            const id = `${board.slug}:${p.key}`
            const on = id === info.id
            return (
              <li key={p.key}>
                <button
                  type="button"
                  onClick={() => onPick(id)}
                  aria-current={on || undefined}
                  className={`w-full rounded-md px-2.5 py-1.5 text-left text-[15px] transition-colors ${on ? 'bg-card font-semibold text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
                >
                  {p.term}
                </button>
              </li>
            )
          })}
        </ul>
        <label className="mt-3 flex cursor-pointer items-center gap-2.5 px-1 text-[15px] text-ink">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="size-4 accent-[var(--color-ink)]" />
          Label them all on the screen
        </label>
      </More>
    </div>
  )
}

// Under the card: keep it open while you move away, or copy a link that opens
// this exact part for someone else.
function Tools({ info, pinned, setPinned, layer }) {
  const quiet = 'border-2 border-ink/25 bg-surface text-ink hover:border-ink'
  return (
    <div className="flex items-center justify-between gap-2 border-t border-line bg-surface-2 px-6 py-2.5">
      <button
        type="button"
        aria-pressed={!!pinned}
        aria-keyshortcuts="P"
        onClick={() => setPinned(pinned ? null : info.id)}
        className={`inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-[13px] font-bold transition-colors ${pinned ? 'border-2 border-ink bg-ink text-surface' : quiet}`}
      >
        {pinned ? 'Pinned' : 'Keep this card'}
        <kbd className={`hidden rounded border px-1 font-mono text-[11px] font-medium xl:inline ${pinned ? 'border-white/40' : 'border-line-strong'}`}>P</kbd>
      </button>
      <CopyButton text={window.location.origin + termLink(layer, info.id)} label="Copy link" className={quiet} />
    </div>
  )
}

export default function DetailsPanel() {
  const { current, terms, pinned, setPinned, showAll, setShowAll, goTo, missing, layer, game } = useInspector()
  const [open, setOpen] = useState(false) // small screens: expanded or not
  const info = current && terms[current.id]
  const pick = (id) => {
    setOpen(false) // small screens: make room to see it
    goTo(id)
  }
  const isMissing = !!info && missing === info.id

  if (game) {
    return (
      <>
        <aside className="sticky top-[104px] hidden max-h-[calc(100dvh-120px)] overflow-y-auto rounded-xl border-2 border-ink bg-surface xl:block" aria-live="polite">
          <GamePanel />
        </aside>
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-surface xl:hidden" aria-live="polite">
          <GamePanel compact />
        </div>
      </>
    )
  }

  const empty = (
    <>
      <div className="border-b-[8px] border-accent bg-ink px-6 pb-5 pt-5 text-white">
        <h2 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em]">Point at anything</h2>
        <p className="mt-1.5 text-[15px] text-[#c9d1e0]">Its name shows up here.</p>
      </div>
      <div className="px-6 py-5 text-[16px] leading-relaxed text-ink">
        <p>Point at any piece of the screen on the left. Its name and what to call it show up here.</p>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop: sticky station board */}
      <aside className="sticky top-[104px] hidden max-h-[calc(100dvh-120px)] flex-col overflow-hidden rounded-xl border-2 border-ink bg-surface xl:flex" aria-live="polite">
        <div className="min-h-0 overflow-y-auto">
          {info ? (
            <>
              <Board info={info} pinned={!!pinned} />
              <Body info={info} onPick={pick} showAll={showAll} setShowAll={setShowAll} missing={isMissing} />
            </>
          ) : (
            empty
          )}
        </div>
        {info && <Tools info={info} pinned={pinned} setPinned={setPinned} layer={layer} />}
      </aside>

      {/* Small screens: a bar at the bottom that can expand */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-surface xl:hidden" aria-live="polite">
        <div className="flex items-center justify-between gap-3 border-b-[5px] border-accent px-4 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate text-[16px] font-extrabold text-ink">
              {info ? info.term : 'Point at or tap anything'}
              {info?.code && <span className="rounded-[3px] bg-accent px-1.5 font-mono text-[11px] font-medium text-on-accent">{info.code}</span>}
            </p>
            <p className="truncate text-[13px] text-ink-2">{info ? (info.part ? info.part.definition : info.board.description) : 'Its name shows up here.'}</p>
          </div>
          {info && (
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-[13px] font-semibold text-ink">
              {open ? 'Less' : 'More'}
            </button>
          )}
        </div>
        {open && info && (
          <div className="max-h-[55vh] overflow-y-auto">
            <Body info={info} onPick={pick} showAll={showAll} setShowAll={setShowAll} missing={isMissing} />
            <Tools info={info} pinned={pinned} setPinned={setPinned} layer={layer} />
          </div>
        )}
      </div>
    </>
  )
}
