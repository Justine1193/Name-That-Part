// ─────────────────────────────────────────────────────────────────────────────
// FlowDiagram — draws backend and hosting boards from `example` data:
// boxes (nodes), arrows (edges), dashed areas (groups) and chips (notes).
//
// Each variant is a "case": which arrows the request travels along (path),
// where it fails (fail), a status message, and small text changes (patch).
// The Run button sends a dot along the path, one arrow at a time.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useId, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import Icon from './icons.jsx'

const STEP_MS = 420

// Where a line from the center of a box toward (tx, ty) leaves the box.
function exitPoint(node, tx, ty, pad = 5) {
  const dx = tx - node.x
  const dy = ty - node.y
  if (!dx && !dy) return [node.x, node.y]
  const hw = node.w / 2 + pad
  const hh = node.h / 2 + pad
  const s = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
  return [node.x + dx * s, node.y + dy * s]
}

// Geometry for one arrow: SVG path, label position and points for the moving dot.
function edgeGeometry(a, b, curve = 0) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const nx = -(b.y - a.y) / len
  const ny = (b.x - a.x) / len
  const cx = mx + nx * curve
  const cy = my + ny * curve
  const [x1, y1] = exitPoint(a, curve ? cx : b.x, curve ? cy : b.y)
  const [x2, y2] = exitPoint(b, curve ? cx : a.x, curve ? cy : a.y, 7)
  const at = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2]
  const points = curve ? Array.from({ length: 13 }, (_, i) => at(i / 12)) : [[x1, y1], [x2, y2]]
  const [lx, ly] = curve ? at(0.5) : [(x1 + x2) / 2, (y1 + y2) / 2]
  return {
    d: curve ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`,
    label: [lx, curve ? ly : ly - 13],
    points,
  }
}

export default function FlowDiagram({ example, variant, mini }) {
  const markerId = useId().replace(/:/g, '')
  const cases = example.cases ?? {}
  const theCase = cases[variant] ?? Object.values(cases)[0] ?? { path: [] }

  // Apply the case's patch (text changes, show/hide) to every item.
  const model = useMemo(() => {
    const patch = theCase.patch ?? {}
    const apply = (item) => ({ ...item, ...(patch[item.id] ?? {}) })
    const nodes = (example.nodes ?? []).map(apply).filter((n) => !n.hidden)
    const byId = {}
    for (const n of nodes) {
      const dot = n.shape === 'dot'
      byId[n.id] = { ...n, w: n.w ?? (dot ? 18 : 112), h: n.h ?? (dot ? 18 : 58) }
    }
    const edges = (example.edges ?? [])
      .map(apply)
      .filter((e) => !e.hidden && byId[e.from] && byId[e.to])
      .map((e) => ({ ...e, geo: edgeGeometry(byId[e.from], byId[e.to], e.curve) }))
    return {
      nodes: Object.values(byId),
      edges,
      groups: (example.groups ?? []).map(apply).filter((g) => !g.hidden),
      notes: (example.notes ?? []).map(apply).filter((n) => !n.hidden),
      path: (theCase.path ?? []).filter((id) => edges.some((e) => e.id === id)),
    }
  }, [example, theCase])

  // run = null (show the end result) or the index of the arrow being travelled.
  const [run, setRun] = useState(null)
  useEffect(() => setRun(null), [variant])
  useEffect(() => {
    if (run === null) return
    const id = setTimeout(() => setRun((r) => (r + 1 >= model.path.length ? null : r + 1)), STEP_MS)
    return () => clearTimeout(id)
  }, [run, model.path.length])

  const doneCount = run === null ? model.path.length : run // arrows fully travelled
  const litEdges = new Set(model.path.slice(0, doneCount))
  const edgeById = Object.fromEntries(model.edges.map((e) => [e.id, e]))
  const litNodes = new Set()
  model.path.slice(0, doneCount).forEach((id) => {
    litNodes.add(edgeById[id].from)
    litNodes.add(edgeById[id].to)
  })
  if (run !== null && model.path[run]) litNodes.add(edgeById[model.path[run]].from)
  const finished = run === null
  const failId = finished ? theCase.fail : null
  const currentEdge = run !== null ? edgeById[model.path[run]] : null

  const tone = theCase.tone === 'error' ? 'border-bad/50 text-bad' : theCase.tone === 'warn' ? 'border-warn/50 text-warn' : 'border-ok/50 text-ok'

  return (
    <div className="relative h-full w-full">
      {/* Groups (dashed areas) */}
      {model.groups.map((g) => (
        <div key={g.id} className="absolute rounded-xl border border-dashed border-line-strong" style={{ left: g.x, top: g.y, width: g.w, height: g.h }}>
          <span
            data-part={g.part ?? g.id}
            data-anchor="100,50"
            className="absolute -top-2.5 left-3 bg-surface px-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink-2"
          >
            {g.label}
          </span>
        </div>
      ))}

      {/* Arrows */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          {['lit', 'dim'].map((kind) => (
            <marker key={kind} id={`${markerId}-${kind}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,1 L9,5 L0,9 z" fill={kind === 'lit' ? '#14213d' : '#9aa4b5'} />
            </marker>
          ))}
        </defs>
        {model.edges.map((e) => {
          const lit = litEdges.has(e.id)
          return (
            <path
              key={e.id}
              d={e.geo.d}
              fill="none"
              stroke={lit ? '#14213d' : '#b9c1cc'}
              strokeWidth={lit ? 2.5 : 1.5}
              strokeDasharray={e.dashed ? '5 4' : undefined}
              markerEnd={`url(#${markerId}-${lit ? 'lit' : 'dim'})`}
              className="transition-[stroke] duration-200"
            />
          )
        })}
      </svg>

      {/* Arrow labels */}
      {model.edges
        .filter((e) => e.label)
        .map((e) => (
          <span
            key={e.id}
            data-part={e.part}
            data-anchor="100,0"
            className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border bg-surface px-1.5 py-px font-mono text-[11px] transition-colors ${
              litEdges.has(e.id) ? 'border-line-strong text-ink' : 'border-line text-mute'
            }`}
            style={{ left: e.geo.label[0], top: e.geo.label[1] }}
          >
            {e.label}
          </span>
        ))}

      {/* Nodes */}
      {model.nodes.map((n) => {
        const lit = litNodes.has(n.id)
        const failed = failId === n.id
        if (n.shape === 'dot') {
          return (
            <div key={n.id} className="absolute" style={{ left: n.x - 9, top: n.y - 9 }}>
              <div
                data-part={n.part ?? n.id}
                className={`size-[18px] rounded-full border-2 transition-colors ${failed ? 'border-bad bg-bad' : lit ? 'border-ink bg-ink' : 'border-line-strong bg-surface'}`}
              />
              <span className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] text-mute">{n.label}</span>
            </div>
          )
        }
        return (
          <div
            key={n.id}
            data-part={n.part ?? n.id}
            data-anchor="100,0"
            className={`absolute flex flex-col items-center justify-center rounded-lg border px-2 text-center transition-colors duration-200 ${
              failed ? 'border-2 border-bad bg-[#fdecea]' : lit ? 'border-2 border-ink bg-surface' : 'border-2 border-line bg-surface'
            }`}
            style={{ left: n.x - n.w / 2, top: n.y - n.h / 2, width: n.w, height: n.h }}
          >
            <span className={`flex items-center gap-1.5 text-[13px] font-medium leading-tight ${failed ? 'text-bad' : lit ? 'text-ink' : 'text-ink-2'}`}>
              {n.icon && <Icon name={n.icon} className="size-3.5 shrink-0" />}
              {n.label}
            </span>
            {n.sub && <span className="mt-0.5 max-w-full truncate font-mono text-[11px] text-mute">{n.sub}</span>}
            {failed && (
              <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-bad text-white" aria-hidden="true">
                <svg viewBox="0 0 12 12" className="size-2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 3l6 6M9 3l-6 6" /></svg>
              </span>
            )}
          </div>
        )
      })}

      {/* Notes (chips with extra info) */}
      {model.notes.map((note) => (
        <span
          key={note.id}
          data-part={note.part ?? note.id}
          data-anchor={note.segments ? '0,50' : '100,0'}
          className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-surface-2 px-2 py-1 text-[11px] text-ink-2 ${
            note.mono ? 'font-mono' : ''
          }`}
          style={{ left: note.x, top: note.y }}
        >
          {note.segments
            ? note.segments.map((s, i) => (
                <span key={i} data-part={s.part} data-anchor="50,0" className={`${i ? 'ml-2' : ''} ${s.part === 'log_level' ? (s.text === 'ERROR' ? 'text-bad' : 'text-ok') : ''}`}>
                  {s.text}
                </span>
              ))
            : note.text}
        </span>
      ))}

      {/* The moving dot */}
      {currentEdge && (
        <motion.span
          key={`${variant}-${run}`}
          className="pointer-events-none absolute -left-[5px] -top-[5px] size-3 rounded-full bg-accent ring-[3px] ring-white"
          initial={{ x: currentEdge.geo.points[0][0], y: currentEdge.geo.points[0][1] }}
          animate={{ x: currentEdge.geo.points.map((p) => p[0]), y: currentEdge.geo.points.map((p) => p[1]) }}
          transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
        />
      )}

      {/* Status + Run button */}
      {!mini && (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
          <span
            data-part="status"
            className={`min-h-6 rounded-md border bg-surface px-2 py-0.5 font-mono text-[11px] transition-opacity ${tone} ${finished && theCase.message ? 'opacity-100' : 'opacity-0'}`}
          >
            {theCase.message ?? ''}
          </span>
          <button
            type="button"
            onClick={() => setRun(0)}
            disabled={run !== null || model.path.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-ink px-3 py-1 text-[13px] font-semibold text-ground hover:bg-ink-2 disabled:opacity-50"
          >
            <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor" aria-hidden="true"><path d="M3 2l7 4-7 4z" /></svg>
            {example.runLabel ?? 'Run'}
          </button>
        </div>
      )}
    </div>
  )
}
