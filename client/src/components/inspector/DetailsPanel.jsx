// ─────────────────────────────────────────────────────────────────────────────
// DetailsPanel — the station board next to the app. A navy name board shows
// what you are pointing at and its stop code; below it, what it means, the
// instruction to copy, and the other stops of the same component.
// Desktop: a sticky column on the right. Small screens: a bar at the bottom.
// When the name changes, its letters flip in like a departure board (GSAP).
// ─────────────────────────────────────────────────────────────────────────────
import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import CopyButton from '../board/CopyButton.jsx'
import { useInspector } from './Inspector.jsx'
import Sep from '../layout/Sep.jsx'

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

function Stops({ board, currentId, onPick }) {
  return (
    <div className="mt-6">
      <h3 className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">Stops on the {board.title}</h3>
      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {board.parts.map((p) => {
          const id = `${board.slug}:${p.key}`
          const on = id === currentId
          return (
            <li key={p.key}>
              <button
                type="button"
                onClick={() => onPick(id)}
                aria-current={on || undefined}
                className={`rounded-full border-2 px-2.5 py-0.5 text-[13px] font-semibold transition-colors ${
                  on ? 'border-accent bg-accent text-on-accent' : 'border-ink text-ink hover:bg-ink hover:text-surface'
                }`}
              >
                {p.term}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Board({ info }) {
  const { part, board } = info
  return (
    <div className="border-b-[8px] border-accent bg-ink px-6 pb-5 pt-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <FlapName key={info.id} text={info.term} className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em]" />
        {info.code && <span className="mt-1.5 shrink-0 rounded-[4px] bg-accent px-2 py-0.5 font-mono text-[13px] font-medium text-on-accent">{info.code}</span>}
      </div>
      <p className="mt-1.5 text-[15px] text-[#c9d1e0]">{part ? <>Part of the {board.title}</> : <>A whole component<Sep />{board.parts.length} parts</>}</p>
    </div>
  )
}

function Body({ info, onPick }) {
  const { board, part } = info
  return (
    <div className="px-6 py-5">
      <p className="text-[16px] leading-relaxed text-ink">{part ? part.definition : board.description}</p>
      {part?.measurementLabel && (
        <p className="mt-2 text-[13px] text-ink-2">
          Spec: <span className="font-mono">{part.measurementLabel}</span>
        </p>
      )}

      {part && (
        <>
          <div className="mt-5 rounded-lg bg-card px-4 pb-3.5 pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">Tell your agent</h3>
              <CopyButton text={part.tellYourAgent} className="-mr-2 border-2 border-ink bg-surface text-ink hover:bg-ink hover:text-surface" />
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{part.tellYourAgent}</p>
          </div>
          <dl className="mt-5 grid gap-2.5 text-[15px] leading-snug">
            <div className="flex gap-3">
              <dt className="mt-px w-[68px] shrink-0 self-start rounded-[4px] bg-bad/10 py-0.5 text-center text-[11px] font-extrabold uppercase tracking-[0.06em] text-bad">Vague</dt>
              <dd className="text-ink-2">“{part.vagueExample}”</dd>
            </div>
            <div className="flex gap-3">
              <dt className="mt-px w-[68px] shrink-0 self-start rounded-[4px] bg-ok/10 py-0.5 text-center text-[11px] font-extrabold uppercase tracking-[0.06em] text-ok">Precise</dt>
              <dd className="text-ink">“{part.preciseExample}”</dd>
            </div>
          </dl>
        </>
      )}
      <Stops board={board} currentId={info.id} onPick={onPick} />
    </div>
  )
}

function Controls({ info, pinned, setPinned, showAll, setShowAll, currentId }) {
  const btn = (on) =>
    `rounded-full border-2 px-3 py-1 text-[13px] font-semibold transition-colors ${on ? 'border-ink bg-ink text-surface' : 'border-ink/25 text-ink hover:border-ink'}`
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" role="switch" aria-checked={showAll} onClick={() => setShowAll(!showAll)} className={btn(showAll)}>
        Show all names
      </button>
      {info && (
        <button type="button" aria-pressed={!!pinned} onClick={() => setPinned(pinned ? null : currentId)} className={btn(!!pinned)}>
          {pinned ? 'Pinned (P to unpin)' : 'Pin (P)'}
        </button>
      )}
    </div>
  )
}

export default function DetailsPanel() {
  const { current, terms, pinned, setPinned, showAll, setShowAll, reveal } = useInspector()
  const [open, setOpen] = useState(false) // small screens: expanded or not
  const info = current && terms[current.id]
  const pick = (id) => {
    reveal(id)
    setPinned(id)
  }
  const controls = <Controls info={info} pinned={pinned} setPinned={setPinned} showAll={showAll} setShowAll={setShowAll} currentId={current?.id} />

  const empty = (
    <>
      <div className="border-b-[8px] border-accent bg-ink px-6 pb-5 pt-5 text-white">
        <h2 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em]">Point at anything</h2>
        <p className="mt-1.5 text-[15px] text-[#c9d1e0]">Its name shows up here.</p>
      </div>
      <div className="px-6 py-5 text-[16px] leading-relaxed text-ink">
        <p>Use the app like a real one: click, type, drag. Every piece you point at gets a sign with its name and stop code, and this board explains it.</p>
        <p className="mt-3 text-[15px] text-ink-2">Keyboard: Tab to a control to name it. P pins the board.</p>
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
              <Board info={info} />
              <Body info={info} onPick={pick} />
            </>
          ) : (
            empty
          )}
        </div>
        <div className="border-t border-line bg-surface-2 px-6 py-3">{controls}</div>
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
            <Body info={info} onPick={pick} />
            <div className="border-t border-line px-6 py-3">{controls}</div>
          </div>
        )}
      </div>
    </>
  )
}
