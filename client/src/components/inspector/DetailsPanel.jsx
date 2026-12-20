// The panel next to the app: everything about what you are hovering.
// Desktop: a sticky column on the right. Small screens: a bar at the bottom.
import { useState } from 'react'
import CopyButton from '../board/CopyButton.jsx'
import { useInspector } from './Inspector.jsx'

function PartList({ board, onPick }) {
  return (
    <div className="mt-4">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">Its parts · click to find one</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {board.parts.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => onPick(`${board.slug}:${p.key}`)}
            className="rounded-full border border-callout/40 px-2 py-0.5 text-[12.5px] text-callout hover:bg-callout/10"
          >
            {p.term}
          </button>
        ))}
      </div>
    </div>
  )
}

function Body({ info, path, terms, onPick }) {
  const { board, part } = info
  return (
    <>
      {path.length > 1 && (
        <p className="flex flex-wrap items-center gap-1 font-mono text-[11px] text-mute">
          {path.map((id, i) => (
            <span key={id} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden="true">›</span>}
              <span className={i === path.length - 1 ? 'text-callout' : ''}>{terms[id]?.term}</span>
            </span>
          ))}
        </p>
      )}
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-paper">{info.term}</h2>
      {part ? (
        <p className="mt-0.5 text-[13px] text-mute">
          part of the <span className="text-soft">{board.title}</span>
          {part.measurementLabel && <span className="ml-2 rounded border border-dashed border-callout-soft/50 px-1 font-mono text-[11px] text-callout-soft">{part.measurementLabel}</span>}
        </p>
      ) : (
        <p className="mt-0.5 text-[13px] text-mute">a whole component</p>
      )}

      <p className="mt-3 text-[15px] leading-relaxed text-soft">{part ? part.definition : board.description}</p>

      {part && (
        <>
          <div className="mt-4 rounded-lg bg-card px-3 pb-2.5 pt-2 text-card-ink">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-card-ink/70">Tell your agent</p>
              <CopyButton text={part.tellYourAgent} className="-mr-1.5 text-card-ink hover:bg-card-ink/10" />
            </div>
            <p className="mt-1 text-[13.5px] leading-relaxed">{part.tellYourAgent}</p>
          </div>
          <dl className="mt-4 grid gap-2 text-[13.5px] leading-snug">
            <div className="flex gap-2">
              <dt className="mt-px w-[62px] shrink-0 self-start rounded bg-bad/15 px-1 py-px text-center font-mono text-[10px] font-medium uppercase text-bad">Vague</dt>
              <dd className="text-mute">“{part.vagueExample}”</dd>
            </div>
            <div className="flex gap-2">
              <dt className="mt-px w-[62px] shrink-0 self-start rounded bg-ok/15 px-1 py-px text-center font-mono text-[10px] font-medium uppercase text-ok">Precise</dt>
              <dd className="text-paper">“{part.preciseExample}”</dd>
            </div>
          </dl>
        </>
      )}
      <PartList board={board} onPick={onPick} />
    </>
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

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={showAll}
        onClick={() => setShowAll(!showAll)}
        className={`rounded-md border px-2 py-1 text-[12px] ${showAll ? 'border-callout/60 bg-callout/10 text-callout' : 'border-line-strong text-soft hover:text-paper'}`}
      >
        Show all names
      </button>
      {info && (
        <button
          type="button"
          onClick={() => setPinned(pinned ? null : current.id)}
          className={`rounded-md border px-2 py-1 text-[12px] ${pinned ? 'border-hot/60 bg-hot/10 text-hot' : 'border-line-strong text-soft hover:text-paper'}`}
        >
          {pinned ? 'Pinned · unpin (P)' : 'Pin (P)'}
        </button>
      )}
    </div>
  )

  const empty = (
    <div>
      <h2 className="text-xl font-semibold text-paper">Hover anything</h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-soft">
        Use the app like a real one: click, type, drag. Point at any piece and its name appears in <span className="text-callout">orange</span>. The full explanation shows up here.
      </p>
      <p className="mt-3 text-[13px] text-mute">Keyboard: Tab to a control to name it. Press P to pin.</p>
    </div>
  )

  return (
    <>
      {/* Desktop: sticky column */}
      <aside className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl border border-line bg-ink-900/95 p-5 xl:block" aria-live="polite">
        {controls}
        <div className="mt-4">{info ? <Body info={info} path={current.path} terms={terms} onPick={pick} /> : empty}</div>
      </aside>

      {/* Small screens: bottom bar that can expand */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink-900/97 px-4 pb-4 pt-3 backdrop-blur xl:hidden" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold text-callout">{info ? info.term : 'Hover or tap anything'}</p>
            <p className="truncate text-[12.5px] text-mute">{info ? (info.part ? info.part.definition : info.board.description) : 'Its name will show up here.'}</p>
          </div>
          {info && (
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="shrink-0 rounded-md border border-line-strong px-2.5 py-1 text-[12.5px] text-soft">
              {open ? 'Less' : 'More'}
            </button>
          )}
        </div>
        {open && info && (
          <div className="mt-3 max-h-[50vh] overflow-y-auto border-t border-line pt-3">
            {controls}
            <div className="mt-3">
              <Body info={info} path={current.path} terms={terms} onPick={pick} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
