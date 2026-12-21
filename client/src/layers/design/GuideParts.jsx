// Small shared pieces of the Design guide: the section heading, drawn icons,
// and the guide's own short line map. Kept apart so DesignGuide.jsx and
// Builders.jsx can both use them.

// Every guide section opens the same way: a centred heading and one line.
export function GuideHeading({ id, title, children }) {
  return (
    <div className="mx-auto max-w-[40rem] text-center">
      <h2 id={id} className="text-balance text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
      <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{children}</p>
    </div>
  )
}

// Drawn icons, one stroke weight, so nothing relies on text glyphs.
const PATHS = {
  arrow: 'M3 8h10M9 4l4 4-4 4',
  down: 'M8 3v10M4 9l4 4 4-4',
  chevron: 'M6 3.5 10.5 8 6 12.5',
  check: 'M3 8.5l3 3 7-7',
  dash: 'M4 8h8',
  replay: 'M3 8a5 5 0 1 0 1.5-3.5M3 2.5V5h2.5',
  search: 'M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM10.8 10.8 14 14',
}
export function Icon({ name, className = 'size-4', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}

// The guide's four tools as stops on a short line, like the header's map.
// It works as tabs: one tool shows at a time, so the page never asks the
// reader to take in everything at once.
export const TOOLS = [
  ['finder', 'Find the word'],
  ['sliders', 'Drag to learn'],
  ['builder', 'Build a prompt'],
  ['rules', 'See the rules'],
]
export function GuideMap({ current, onPick }) {
  return (
    <div role="tablist" aria-label="Design guide tools" className="relative mx-auto mt-6 grid max-w-[720px] grid-cols-4">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-[12.5%] top-[13px] h-1.5 rounded-full bg-accent" />
      {TOOLS.map(([id, label]) => {
        const on = current === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={on}
            aria-controls={`panel-${id}`}
            onClick={() => onPick(id)}
            className="group relative flex flex-col items-center gap-2 rounded-md px-1 pb-1 text-center"
          >
            <span className="relative z-10 grid h-8 place-items-center">
              <span className={`block rounded-full bg-surface transition-transform duration-150 ${on ? 'size-8 border-[6px] border-accent shadow-[0_0_0_3px_#fff]' : 'size-6 border-[5px] border-ink group-hover:scale-110'}`} />
            </span>
            <span className={`text-[13px] leading-tight sm:text-[15px] ${on ? 'font-extrabold text-ink' : 'font-semibold text-ink-2 group-hover:text-ink'}`}>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
