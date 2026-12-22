// ─────────────────────────────────────────────────────────────────────────────
// SystemScreen — the API, Backend, Database and Hosting layers on one page.
// Every board of the layer is a live, working panel (press Send / Run, switch
// scenarios), and every piece can be hovered to see its name.
//
// Each panel is drawn by a generic renderer from the board's `example` data,
// so a new board added in server/seed-data/ shows up here with no code.
// ─────────────────────────────────────────────────────────────────────────────
import { useRef, useState } from 'react'
import { isShown, useGoTo } from '../components/inspector/index.js'
import Stage from '../components/board/Stage.jsx'
import OneAtATime from '../components/layout/OneAtATime.jsx'
import ApiPanel from '../examples/renderers/ApiPanel.jsx'
import FlowDiagram from '../examples/renderers/FlowDiagram.jsx'
import TableQuery from '../examples/renderers/TableQuery.jsx'

const RENDERERS = { api: ApiPanel, backend: FlowDiagram, hosting: FlowDiagram, database: TableQuery }

function SystemPanel({ board, featured }) {
  const Renderer = RENDERERS[board.boardType]
  const [variant, setVariant] = useState(board.variants[0]?.stateKey)
  const [width, height] = board.example?.size ?? [760, 400]
  const ref = useRef(null)

  // Some parts only exist in one scenario ("Rollback" needs a failed deploy).
  // When one is asked for, try the scenarios in turn until it shows up.
  useGoTo((slug, part) => {
    if (slug !== board.slug || !part) return
    let i = 0
    let timer = setTimeout(function look() {
      const found = [...(ref.current?.querySelectorAll(`[data-part="${part}"]`) ?? [])].some(isShown)
      if (found || i >= board.variants.length) return
      setVariant(board.variants[i++].stateKey)
      timer = setTimeout(look, 250)
    }, 250)
    return () => clearTimeout(timer)
  })
  if (!Renderer) return null

  return (
    <section ref={ref} aria-labelledby={`h-${board.slug}`} className={`rounded-xl bg-surface p-4 sm:p-6 ${featured ? 'border-[3px] border-accent' : 'border-2 border-ink'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          {featured && <p className="mb-2 inline-block rounded-[4px] bg-accent px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-on-accent">Start here</p>}
          <h2 id={`h-${board.slug}`} className="text-[20px] font-extrabold tracking-[-0.01em] text-ink">
            {board.title}
          </h2>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{board.description}</p>
        </div>
      </div>
      {board.variants.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={`${board.title} scenario`}>
          <span className="mr-1 text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">Try</span>
          {board.variants.map((v) => (
            <button
              key={v.stateKey}
              type="button"
              role="radio"
              aria-checked={v.stateKey === variant}
              title={v.description}
              onClick={() => setVariant(v.stateKey)}
              className={`rounded-full border-2 px-3 py-0.5 text-[13px] font-semibold transition-colors ${
                v.stateKey === variant ? 'border-accent bg-accent text-on-accent' : 'border-ink/25 text-ink hover:border-ink'
              }`}
            >
              {v.name}
            </button>
          ))}
        </div>
      )}
      <div className="blueprint mt-4 rounded-lg border border-line px-2 py-4">
        <Stage width={width} height={height} maxScale={1.15}>
          {/* data-board names everything inside as part of this board */}
          <div data-board={board.slug} className="h-full w-full">
            <Renderer key={variant} board={board} example={board.example} variant={variant} />
          </div>
        </Stage>
      </div>
    </section>
  )
}

const ICONS = {
  compare: 'M2 3h5v10H2zM9 3h5v10H9zM4.5 6v4M11.5 6v4',
  table: 'M1.5 2.5h13v11h-13zM1.5 6h13M1.5 9.5h13M6 6v7.5',
  braces: 'M5.5 2.5C4 2.5 4 3.5 4 5s-.5 2.5-2 3c1.5.5 2 1.5 2 3s0 2.5 1.5 2.5M10.5 2.5c1.5 0 1.5 1 1.5 2.5s.5 2.5 2 3c-1.5.5-2 1.5-2 3s0 2.5-1.5 2.5',
}

// Boards one at a time (see OneAtATime): a row of board names on top, one
// working panel, Previous / Next below. A single board shows on its own.
function Boards({ list, featured }) {
  if (list.length === 1) return <SystemPanel board={list[0]} featured={featured} />
  return <OneAtATime label="Boards" items={list.map((b) => ({ id: b.slug, label: b.title, render: () => <SystemPanel board={b} /> }))} />
}

// A layer split into tabs (see LAYER_GROUPS in layers.js). The featured board
// is the first tab, marked "Start here"; then one tab per group.
function GroupedScreen({ boards, groups }) {
  const bySlug = Object.fromEntries(boards.map((b) => [b.slug, b]))
  const tabs = [
    ...(bySlug[groups.featured] ? [{ id: 'start', label: bySlug[groups.featured].title, icon: 'compare', intro: 'Start here: the big difference, side by side.', boards: [groups.featured], featured: true }] : []),
    ...groups.tabs,
  ]
  const [tab, setTab] = useState(tabs[0].id)
  const current = tabs.find((t) => t.id === tab)
  useGoTo((board) => {
    const owner = tabs.find((t) => t.boards.includes(board))
    if (owner) setTab(owner.id)
  })
  return (
    <div className="grid gap-5">
      <div role="tablist" aria-label="Kinds of database" className={`grid overflow-hidden rounded-xl border-2 border-ink ${tabs.length === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {tabs.map((t, i) => {
          const on = t.id === tab
          const count = t.boards.filter((s) => bySlug[s]).length
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`flex items-start gap-3 px-5 py-4 text-left transition-colors ${i > 0 ? 'border-t-2 border-ink md:border-l-2 md:border-t-0' : ''} ${on ? 'bg-ink text-surface' : 'bg-surface text-ink hover:bg-surface-2'}`}
            >
              <svg viewBox="0 0 16 16" className={`mt-1 size-5 shrink-0 ${on ? 'text-surface' : 'text-ink-2'}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ICONS[t.icon]} />
              </svg>
              <span>
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[20px] font-extrabold leading-tight">{t.label}</span>
                  {!t.featured && <span className={`text-[13px] font-semibold ${on ? 'text-[#c9d1e0]' : 'text-mute'}`}>{count} boards</span>}
                </span>
                <span className={`mt-1 block text-[15px] leading-snug ${on ? 'text-[#c9d1e0]' : 'text-ink-2'}`}>{t.intro}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div id={`panel-${current.id}`} role="tabpanel" aria-labelledby={`tab-${current.id}`}>
        <Boards key={current.id} list={current.boards.map((s) => bySlug[s]).filter(Boolean)} featured={current.featured} />
      </div>
    </div>
  )
}

export default function SystemScreen({ boards, groups }) {
  if (groups) return <GroupedScreen boards={boards} groups={groups} />
  return <Boards list={boards} />
}
