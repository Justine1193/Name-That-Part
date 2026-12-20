// ─────────────────────────────────────────────────────────────────────────────
// TableQuery — draws database boards from `example` data: one or more tables,
// lines for relationships, and a query panel with a Run button.
//
// Each variant is a "case" that can change the query, highlight rows/columns,
// add rows or columns, and change cells, to show what the query does.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { highlight } from './Code.jsx'

const ROW_TONE = {
  selected: 'bg-paper/[0.09] text-paper shadow-[inset_2px_0_0_#f4f3ef]',
  new: 'bg-ok/[0.12] text-ok shadow-[inset_2px_0_0_#3ddc97]',
  deleted: 'bg-bad/[0.1] text-bad line-through shadow-[inset_2px_0_0_#ff5d5d]',
  changed: 'text-paper',
}
const RESULT_TONE = { ok: 'text-ok', warn: 'text-warn', error: 'text-bad' }

const cellText = (v) => (v === null || v === undefined ? 'NULL' : String(v))

// Build each table as it looks in this case.
function buildTables(example, theCase) {
  return example.tables.map((t) => {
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
      return Math.max(46, Math.round(longest * 7.3 + 22))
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
    <span data-part={part} className={`ml-1 rounded px-1 font-mono text-[9.5px] font-semibold ${tone}`}>
      {children}
    </span>
  )
}

function TableCard({ table, show }) {
  let firstNullTagged = false
  return (
    <div className="absolute overflow-hidden rounded-lg border border-line-strong bg-ink-850" style={{ left: table.x, top: table.y }}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <svg viewBox="0 0 16 16" className="size-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="11" rx="1.2" />
          <path d="M1.5 6h13M1.5 9.5h13M6 6v7.5" />
        </svg>
        <span data-part={table.part} data-anchor="100,0" className="font-mono text-[13px] font-semibold text-paper">
          {table.name}
        </span>
        <span className="font-mono text-[10.5px] text-mute">{table.rows.length} rows</span>
      </div>
      {/* Column names */}
      <div className="flex border-b border-line bg-ink-800">
        {table.columns.map((c, ci) => (
          <div
            key={c.name}
            data-col={`${table.name}.${c.name}`}
            className={`flex items-center px-2.5 py-1 font-mono text-[12px] font-medium ${table.marks[`col:${c.name}`] ? 'text-callout' : c.isNew ? 'text-ok' : 'text-paper'}`}
            style={{ width: table.widths[ci] }}
          >
            <span data-part={c.part} data-anchor="100,0">{c.name}</span>
            {c.pk && <Badge part="primary_key" tone="bg-hot/15 text-hot">PK</Badge>}
            {c.fk && <Badge part="foreign_key" tone="bg-callout/15 text-callout">FK</Badge>}
            {c.index && <Badge part="index" tone="bg-[#8ab4ff]/15 text-[#8ab4ff]">IDX</Badge>}
            {c.isNew && <Badge tone="bg-ok/15 text-ok">NEW</Badge>}
          </div>
        ))}
      </div>
      {/* Column types = the schema */}
      <div data-part={table.typesPart} data-anchor="60,50" className="flex border-b border-line">
        {table.columns.map((c, ci) => (
          <div key={c.name} className="px-2.5 py-0.5 font-mono text-[10.5px] text-mute" style={{ width: table.widths[ci] }}>
            {c.type}
          </div>
        ))}
      </div>
      {/* Rows */}
      {table.rows.length === 0 && <div className="px-3 py-2 font-mono text-[11.5px] italic text-mute">(no rows yet)</div>}
      {table.rows.map((row, ri) => {
        const tone = show ? table.marks[`row:${ri}`] : null
        const isRowPart = table.rowPart?.index === ri
        return (
          <div
            key={ri}
            data-part={isRowPart ? table.rowPart.part : undefined}
            data-anchor={isRowPart ? '0,50' : undefined}
            className={`flex border-b border-line/60 transition-colors duration-200 last:border-b-0 ${tone ? ROW_TONE[tone] : 'text-soft'}`}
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
                  className={`truncate px-2.5 py-1 font-mono text-[12px] ${isNull ? 'italic text-mute' : ''} ${changed ? 'bg-warn/20 text-warn' : ''} ${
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
      const r = el.getBoundingClientRect()
      return { left: (r.left - box.left) / scale, right: (r.right - box.left) / scale, y: (r.top + r.height / 2 - box.top) / scale }
    }
    setLines(
      example.relations
        .map((rel) => {
          const a = pos(rel.from)
          const b = pos(rel.to)
          if (!a || !b) return null
          // go out of the side that faces the other table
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

      {lines.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,1 L9,5 L0,9 z" fill="#f4f3ef" />
            </marker>
          </defs>
          {lines.map((l) => (
            <path key={l.from} d={l.d} fill="none" stroke="#f4f3ef" strokeWidth="1.4" markerEnd={`url(#${markerId})`} />
          ))}
        </svg>
      )}
      {lines.map((l) => (
        <span
          key={l.from}
          data-part={l.part}
          data-anchor="100,0"
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-line-strong bg-ink-900 px-1.5 py-px font-mono text-[11px] text-paper"
          style={{ left: l.at[0], top: l.at[1] }}
        >
          {l.label}
        </span>
      ))}

      {/* Query panel */}
      <div className="absolute rounded-lg border border-line bg-ink-950/90" style={codeStyle}>
        <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
          <span className="truncate font-mono text-[11px] text-mute">{code.title}</span>
          {!mini && (
            <button
              type="button"
              onClick={() => setRunning(true)}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded bg-paper px-2.5 py-0.5 text-[12px] font-semibold text-ink-950 hover:bg-white disabled:opacity-50"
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
            className="whitespace-pre font-mono text-[12.5px] leading-[1.55] text-paper"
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
                  className={`rounded-md border px-2 py-0.5 text-[11.5px] ${on ? 'border-callout bg-callout/10 text-callout' : 'border-line text-mute'}`}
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
                <motion.div className="h-full bg-callout" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 0.6, ease: 'linear' }} />
              </div>
            </div>
          ) : (
            <p data-part="result" data-anchor="0,50" className={`font-mono text-[11.5px] ${RESULT_TONE[theCase.tone] ?? 'text-soft'}`}>
              {theCase.result ?? ' '}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

