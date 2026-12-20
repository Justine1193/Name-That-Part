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
    <section aria-labelledby={`h-${board.slug}`} className="rounded-xl border-2 border-ink bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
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

export default function SystemScreen({ boards }) {
  return (
    <div className="grid gap-6">
      {boards.map((b) => (
        <SystemPanel key={b.slug} board={b} />
      ))}
    </div>
  )
}
