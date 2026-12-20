// ─────────────────────────────────────────────────────────────────────────────
// SystemScreen — the API, Backend, Database and Hosting layers on one page.
// Every board of the layer is a live, working panel (press Send / Run, switch
// scenarios), and every piece can be hovered to see its name.
//
// Each panel is drawn by a generic renderer from the board's `example` data,
// so a new board added in server/seed-data/ shows up here with no code.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react'
import Stage from '../components/board/Stage.jsx'
import ApiPanel from '../examples/renderers/ApiPanel.jsx'
import FlowDiagram from '../examples/renderers/FlowDiagram.jsx'
import TableQuery from '../examples/renderers/TableQuery.jsx'

const RENDERERS = { api: ApiPanel, backend: FlowDiagram, hosting: FlowDiagram, database: TableQuery }

function SystemPanel({ board }) {
  const Renderer = RENDERERS[board.boardType]
  const [variant, setVariant] = useState(board.variants[0]?.stateKey)
  const [width, height] = board.example?.size ?? [760, 400]
  if (!Renderer) return null

  return (
    <section aria-labelledby={`h-${board.slug}`} className="rounded-xl border border-line bg-ink-900/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <h2 id={`h-${board.slug}`} className="text-[17px] font-semibold text-paper">
            {board.title}
          </h2>
          <p className="mt-0.5 text-[13.5px] leading-relaxed text-mute">{board.description}</p>
        </div>
      </div>
      {board.variants.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={`${board.title} scenario`}>
          <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">Try:</span>
          {board.variants.map((v) => (
            <button
              key={v.stateKey}
              type="button"
              role="radio"
              aria-checked={v.stateKey === variant}
              title={v.description}
              onClick={() => setVariant(v.stateKey)}
              className={`rounded-full border px-2.5 py-1 text-[12.5px] transition-colors ${
                v.stateKey === variant ? 'border-paper bg-paper text-ink-950' : 'border-line-strong text-soft hover:border-mute hover:text-paper'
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

export default function SystemScreen({ boards }) {
  return (
    <div className="grid gap-6">
      {boards.map((b) => (
        <SystemPanel key={b.slug} board={b} />
      ))}
    </div>
  )
}
