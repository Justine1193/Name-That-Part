// ─────────────────────────────────────────────────────────────────────────────
// TableQuery — draws database boards from `example` data: SQL tables, NoSQL
// document collections and key-value stores (see Documents.jsx), lines for
// relationships, and a query panel with a Run button.
//
// Each variant is a "case" that can change the query, highlight rows/columns,
// add rows or columns, and change cells, to show what the query does.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { highlight } from './Code.jsx'
import { CollectionCard, StoreCard, buildCollections, buildStores } from './Documents.jsx'

const ROW_TONE = {
  selected: 'bg-ink/[0.09] text-ink',
  new: 'bg-ok/[0.12] text-ok',
  deleted: 'bg-bad/[0.1] text-bad line-through',
  changed: 'text-ink',
}
const RESULT_TONE = { ok: 'text-ok', warn: 'text-warn', error: 'text-bad' }

const cellText = (v) => (v === null || v === undefined ? 'NULL' : String(v))

// Build each table as it looks in this case.
function buildTables(example, theCase) {
  return (example.tables ?? []).map((t) => {
    const added = (theCase.addColumns?.[t.name] ?? []).map((c) => ({ ...c, isNew: true }))
    const columns = [...t.columns, ...added]
    const rows = [...t.rows, ...(theCase.addRows?.[t.name] ?? [])].map((r, ri) =>
      columns.map((c, ci) => (ci < r.length ? r[ci] : c.values?.[ri] ?? null)),
    )
    const changed = new Set()
    for (const [ri, col, value] of theCase.setCells?.[t.name] ?? []) {
      const ci = columns.findIndex((c) => c.name === col)
      if (rows[ri] && ci >= 0) {
        rows[ri][ci] = value
        changed.add(`${ri}:${col}`)
      }
    }
    // Column widths from the longest text (monospace ≈ 7.3 px per character).
    const widths = columns.map((c, ci) => {
      const badge = (c.pk || c.fk || c.index ? 4 : 0) + (c.isNew ? 4 : 0)
      const longest = Math.max(c.name.length + badge, (c.type ?? '').length, ...rows.map((r) => cellText(r[ci]).length))
      return Math.max(46, Math.round(longest * 7.8 + 24)) // room for bold (highlighted) text too
    })
    const marks = {}
    for (const h of theCase.highlight ?? []) {
      if (h.table !== t.name) continue
      for (const r of h.rows ?? []) marks[`row:${r}`] = h.tone ?? 'selected'
      for (const c of h.cols ?? []) marks[`col:${c}`] = h.tone ?? 'selected'
    }
    return { ...t, columns, rows, widths, changed, marks }
  })
}

function Badge({ children, part, tone }) {
  return (
    <span data-part={part} className={`ml-1 rounded px-1 font-mono text-[11px] font-semibold ${tone}`}>
      {children}
    </span>
  )
}

function TableCard({ table, show }) {
  let firstNullTagged = false
  return (
    <div data-table={table.name} className="absolute overflow-hidden rounded-lg border border-line-strong bg-surface-2" style={{ left: table.x, top: table.y }}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <svg viewBox="0 0 16 16" className="size-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="11" rx="1.2" />
          <path d="M1.5 6h13M1.5 9.5h13M6 6v7.5" />
        </svg>
        <span data-part={table.part} data-anchor="100,0" className="font-mono text-[13px] font-semibold text-ink">
          {table.name}
        </span>
        <span className="font-mono text-[11px] text-mute">{table.rows.length} rows</span>
      </div>
      {/* Column names */}
      <div className="flex border-b border-line bg-surface-3">
        {table.columns.map((c, ci) => (
          <div
            key={c.name}
            data-col={`${table.name}.${c.name}`}
            className={`flex items-center px-2.5 py-1 font-mono text-[13px] font-medium ${table.marks[`col:${c.name}`] ? 'text-accent' : c.isNew ? 'text-ok' : 'text-ink'}`}
            style={{ width: table.widths[ci] }}
          >
            <span data-part={c.part} data-anchor="100,0">{c.name}</span>
            {c.pk && <Badge part="primary_key" tone="bg-ink text-white">PK</Badge>}
            {c.fk && <Badge part="foreign_key" tone="bg-accent/15 text-accent">FK</Badge>}
            {c.index && <Badge part="index" tone="border border-accent text-accent-soft">IDX</Badge>}
            {c.isNew && <Badge tone="bg-ok/15 text-ok">NEW</Badge>}
          </div>
        ))}
      </div>
      {/* Column types = the schema */}
      <div data-part={table.typesPart} data-anchor="60,50" className="flex border-b border-line">
        {table.columns.map((c, ci) => (
          <div key={c.name} className="px-2.5 py-0.5 font-mono text-[11px] text-mute" style={{ width: table.widths[ci] }}>
            {c.type}
          </div>
        ))}
      </div>
      {/* Rows */}
      {table.rows.length === 0 && <div className="px-3 py-2 font-mono text-[11px] italic text-mute">(no rows yet)</div>}
      {table.rows.map((row, ri) => {
        const tone = show ? table.marks[`row:${ri}`] : null
        const isRowPart = table.rowPart?.index === ri
        return (
          <div
            key={ri}
            data-part={isRowPart ? table.rowPart.part : undefined}
            data-anchor={isRowPart ? '0,50' : undefined}
            className={`flex border-b border-line/60 transition-colors duration-200 last:border-b-0 ${tone ? ROW_TONE[tone] : 'text-ink-2'}`}
          >
            {row.map((value, ci) => {
              const col = table.columns[ci].name
              const isNull = value === null || value === undefined
              const tagNull = isNull && !firstNullTagged
              if (tagNull) firstNullTagged = true
              const changed = show && table.changed.has(`${ri}:${col}`)
              return (
                <div
                  key={ci}
                  data-part={tagNull ? 'null_value' : undefined}
                  data-anchor="100,0"
                  className={`truncate px-2.5 py-1 font-mono text-[13px] ${isNull ? 'italic text-mute' : ''} ${changed ? 'bg-warn/20 text-warn' : ''} ${
                    show && table.marks[`col:${col}`] && tone ? 'font-semibold' : ''
                  }`}
                  style={{ width: table.widths[ci] }}
                >
                  {cellText(value)}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

// Wraps words like JOIN in the query with data-part so they get a hotspot.
function markedCode(text, lang, marks = []) {
  let html = highlight(text, lang)
  for (const m of marks) {
    html = html.replace(new RegExp(`(<span[^>]*>)?${m.text}(</span>)?`), (match) => `<span data-part="${m.part}">${match}</span>`)
  }
  return html
}

export default function TableQuery({ example, variant, mini }) {
  const cases = example.cases ?? {}
  const theCase = cases[variant] ?? Object.values(cases)[0] ?? {}
  const tables = useMemo(() => buildTables(example, theCase), [example, theCase])
  const collections = useMemo(() => buildCollections(example, theCase), [example, theCase])
  const stores = useMemo(() => buildStores(example, theCase), [example, theCase])
  const code = example.code
  const query = theCase.code ?? code.text
  const [running, setRunning] = useState(false)
  useEffect(() => setRunning(false), [variant])
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setRunning(false), 650)
    return () => clearTimeout(id)
  }, [running])

  // Relationship lines: measured from the column headers after drawing.
  const rootRef = useRef(null)
  const [lines, setLines] = useState([])
  const markerId = useId().replace(/:/g, '')
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !example.relations?.length) return
    const box = root.getBoundingClientRect()
    const scale = box.width / root.offsetWidth || 1
    const pos = (key) => {
      const el = root.querySelector(`[data-col="${key}"]`)
      if (!el) return null
      // x from the table's outer edge, so lines never cross other columns;
      // y from the key column's row.
      const r = el.getBoundingClientRect()
      const card = (el.closest('[data-table]') ?? el).getBoundingClientRect()
      return { left: (card.left - box.left) / scale, right: (card.right - box.left) / scale, y: (r.top + r.height / 2 - box.top) / scale }
    }
    setLines(
      example.relations
        .map((rel) => {
          const a = pos(rel.from)
          const b = pos(rel.to)
          if (!a || !b) return null
          // Tables stacked above each other: loop out of their left sides.
          if (a.left < b.right && b.left < a.right) {
            const out = Math.min(a.left, b.left) - 48
            return { ...rel, d: `M ${a.left} ${a.y} C ${out} ${a.y}, ${out} ${b.y}, ${b.left} ${b.y}`, at: [out + 12, (a.y + b.y) / 2] }
          }
          // Side by side: go out of the sides that face each other.
          const [x1, x2] = a.left > b.right ? [a.left, b.right] : [a.right, b.left]
          const midX = (x1 + x2) / 2
          return { ...rel, d: `M ${x1} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${x2} ${b.y}`, at: [midX, (a.y + b.y) / 2] }
        })
        .filter(Boolean),
    )
  }, [example.relations, tables])

  const codeStyle = code.x !== undefined ? { left: code.x, top: code.y, width: code.w } : { left: 30, right: 30, bottom: 16 }

  return (
    <div ref={rootRef} className="relative h-full w-full">
      {tables.map((t) => (
        <TableCard key={t.name} table={t} show={!running} />
      ))}
      {collections.map((c) => (
        <CollectionCard key={c.name} c={c} show={!running} />
      ))}
      {stores.map((st) => (
        <StoreCard key={st.name} s={st} show={!running} />
      ))}

      {lines.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,1 L9,5 L0,9 z" fill="#14213d" />
            </marker>
          </defs>
          {lines.map((l) => (
            <path key={l.from} d={l.d} fill="none" stroke="#14213d" strokeWidth="1.4" markerEnd={`url(#${markerId})`} />
          ))}
        </svg>
      )}
      {lines.map((l) => (
        <span
          key={l.from}
          data-part={l.part}
          data-anchor="100,0"
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-line-strong bg-surface px-1.5 py-px font-mono text-[11px] text-ink"
          style={{ left: l.at[0], top: l.at[1] }}
        >
          {l.label}
        </span>
      ))}

      {/* Query panel */}
      <div className="absolute rounded-lg border border-line bg-ground/90" style={codeStyle}>
        <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
          <span className="truncate font-mono text-[11px] text-mute">{code.title}</span>
          {!mini && (
            <button
              type="button"
              onClick={() => setRunning(true)}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded bg-ink px-2.5 py-0.5 text-[13px] font-semibold text-ground hover:bg-ink-2 disabled:opacity-50"
            >
              <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor" aria-hidden="true"><path d="M3 2l7 4-7 4z" /></svg>
              {example.runLabel ?? 'Run'}
            </button>
          )}
        </div>
        <div className="px-3 py-2">
          <pre
            data-part={code.part}
            data-anchor="0,0"
            className="whitespace-pre font-mono text-[13px] leading-[1.55] text-ink"
            dangerouslySetInnerHTML={{ __html: markedCode(query, code.lang, code.marks) }}
          />
        </div>
        {example.chips?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-3 pb-2">
            {example.chips.map((chip) => {
              const on = theCase.activeChip === chip.part
              return (
                <span
                  key={chip.part}
                  data-part={chip.part}
                  data-anchor="100,0"
                  className={`rounded-md border px-2 py-0.5 text-[11px] ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-mute'}`}
                >
                  {chip.label} <span className="font-mono">{chip.code}</span>
                </span>
              )
            })}
          </div>
        )}
        <div className="border-t border-line px-3 py-1.5">
          {running ? (
            <div className="h-[18px] pt-2">
              <div className="h-0.5 overflow-hidden rounded bg-line">
                <motion.div className="h-full bg-accent" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 0.6, ease: 'linear' }} />
              </div>
            </div>
          ) : (
            <p data-part="result" data-anchor="0,50" className={`font-mono text-[11px] ${RESULT_TONE[theCase.tone] ?? 'text-ink-2'}`}>
              {theCase.result ?? ' '}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

