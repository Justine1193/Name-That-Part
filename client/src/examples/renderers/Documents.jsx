// ─────────────────────────────────────────────────────────────────────────────
// Documents — the NoSQL half of the Database layer, drawn next to SQL tables
// by TableQuery.
//
// example.collections  [{ name, x, y, w, columns (1 or 2), part, docPart: { index, part },
//                         marks: { fieldName: part }, docs: [ {...} ] }]
//   A document database (MongoDB, Firestore): each item is a JSON document.
//   `marks` names fields of the FIRST document (e.g. _id → document_id,
//   stock → nested_object) so each idea has one place to hover.
// example.stores       [{ name, x, y, w, part, keyPart, valuePart, ttlPart,
//                         namespacePart, entries: [[key, value, ttl]] }]
//   A key-value store (Redis): a list of keys, each with one value.
//
// A case can change them:
//   highlightDocs: [{ collection, docs: [i], tone }]   addDocs: { coll: [ {...} ] }
//   setFields: { coll: [[docIndex, 'field', value]] }
//   highlightKeys: [{ store, keys: ['session:7f3a'], tone }]
//   setKeys: { store: [[key, value, ttl]] }   deleteKeys: { store: ['key'] }
// ─────────────────────────────────────────────────────────────────────────────

// Solid tints (the gaps between documents are drawn by the background).
const TONE = {
  selected: 'bg-[color-mix(in_oklab,var(--color-ink)_7%,var(--color-surface-2))]',
  new: 'bg-[color-mix(in_oklab,var(--color-ok)_12%,var(--color-surface-2))]',
  deleted: 'bg-[color-mix(in_oklab,var(--color-bad)_9%,var(--color-surface-2))] line-through',
  changed: 'bg-[color-mix(in_oklab,var(--color-warn)_14%,var(--color-surface-2))]',
}

const isPlain = (v) => v && typeof v === 'object' && !Array.isArray(v)
const json = (v) => (typeof v === 'string' ? `"${v}"` : v === null ? 'null' : String(v))

function Value({ v }) {
  if (Array.isArray(v)) {
    return (
      <span className="text-ink-2">
        [{v.map((x, i) => (
          <span key={i}>
            {i > 0 && ', '}
            <span className="text-ink">{json(x)}</span>
          </span>
        ))}]
      </span>
    )
  }
  return <span className={typeof v === 'string' ? 'text-ink' : 'text-accent-soft'}>{json(v)}</span>
}

// One document as indented JSON lines. Fields named in `marks` become parts.
function DocLines({ doc, marks, changed }) {
  const entries = Object.entries(doc)
  return (
    <div className="font-mono text-[13px] leading-[1.55]">
      <div className="text-mute">{'{'}</div>
      {entries.map(([key, value], i) => {
        const comma = i < entries.length - 1 ? ',' : ''
        const tint = changed?.has(key) ? 'bg-warn/20' : ''
        // A list of objects (like orders inside a user): one object per line.
        if (Array.isArray(value) && value.some(isPlain)) {
          return (
            <div key={key} data-part={marks?.[key]} data-anchor="100,0" className={`pl-4 ${tint}`}>
              <span className="text-ink-2">"{key}"</span>: <span className="text-mute">[</span>
              {value.map((item, j) => (
                <div key={j} className="pl-4">
                  <span className="text-mute">{'{ '}</span>
                  {Object.entries(item).map(([k, v], n) => (
                    <span key={k}>
                      {n > 0 && ', '}
                      <span className="text-ink-2">"{k}"</span>: <Value v={v} />
                    </span>
                  ))}
                  <span className="text-mute">{' }'}</span>
                  {j < value.length - 1 ? ',' : ''}
                </div>
              ))}
              <span className="text-mute">]</span>
              {comma}
            </div>
          )
        }
        if (isPlain(value)) {
          const inner = Object.entries(value)
          return (
            <div key={key} data-part={marks?.[key]} data-anchor="100,0" className={`pl-4 ${tint}`}>
              <span className="text-ink-2">"{key}"</span>: <span className="text-mute">{'{'}</span>
              {inner.map(([k, v], j) => (
                <div key={k} className="pl-4">
                  <span className="text-ink-2">"{k}"</span>: <Value v={v} />
                  {j < inner.length - 1 ? ',' : ''}
                </div>
              ))}
              <span className="text-mute">{'}'}</span>
              {comma}
            </div>
          )
        }
        return (
          <div key={key} className={`pl-4 ${tint}`}>
            <span data-part={marks?.[key]} data-anchor="100,0">
              <span className="text-ink-2">"{key}"</span>: <Value v={value} />
            </span>
            {comma}
          </div>
        )
      })}
      <div className="text-mute">{'}'}</div>
    </div>
  )
}

export function buildCollections(example, theCase) {
  return (example.collections ?? []).map((c) => {
    const docs = [...c.docs, ...(theCase.addDocs?.[c.name] ?? [])].map((d) => ({ ...d }))
    const changed = docs.map(() => new Set())
    for (const [i, field, value] of theCase.setFields?.[c.name] ?? []) {
      if (!docs[i]) continue
      if (value === undefined) delete docs[i][field]
      else docs[i][field] = value
      changed[i].add(field)
    }
    const tones = {}
    for (const h of theCase.highlightDocs ?? []) if (h.collection === c.name) for (const i of h.docs) tones[i] = h.tone ?? 'selected'
    const added = (theCase.addDocs?.[c.name] ?? []).length
    for (let i = docs.length - added; i < docs.length; i++) tones[i] ??= 'new'
    return { ...c, docs, changed, tones }
  })
}

export function CollectionCard({ c, show }) {
  return (
    <div className="absolute overflow-hidden rounded-lg border border-line-strong bg-surface-2" style={{ left: c.x, top: c.y, width: c.w }}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <span className="font-mono text-[13px] font-semibold text-mute" aria-hidden="true">{'{ }'}</span>
        <span data-part={c.part} data-anchor="100,0" className="font-mono text-[13px] font-semibold text-ink">{c.name}</span>
        <span className="font-mono text-[11px] text-mute">{c.docs.length} documents</span>
      </div>
      <div className={`grid gap-px bg-line ${c.columns === 2 ? 'grid-cols-2' : ''}`}>
        {c.docs.map((doc, i) => (
          <div
            key={i}
            data-part={c.docPart?.index === i ? c.docPart.part : undefined}
            data-anchor="0,0"
            className={`px-3 py-1.5 transition-colors duration-200 ${show && c.tones[i] ? TONE[c.tones[i]] : 'bg-surface-2'}`}
          >
            <DocLines doc={doc} marks={i === 0 ? c.marks : undefined} changed={show ? c.changed[i] : undefined} />
          </div>
        ))}
        {/* an odd number of documents in two columns: fill the empty cell */}
        {c.columns === 2 && c.docs.length % 2 === 1 && <div className="bg-surface-2" aria-hidden="true" />}
      </div>
    </div>
  )
}

export function buildStores(example, theCase) {
  return (example.stores ?? []).map((s) => {
    const gone = new Set(theCase.deleteKeys?.[s.name] ?? [])
    const entries = s.entries.filter(([k]) => !gone.has(k)).map((e) => [...e])
    const fresh = new Set()
    for (const [k, v, ttl] of theCase.setKeys?.[s.name] ?? []) {
      const at = entries.findIndex(([key]) => key === k)
      if (at >= 0) entries[at] = [k, v, ttl]
      else entries.push([k, v, ttl])
      fresh.add(k)
    }
    const tones = {}
    for (const h of theCase.highlightKeys ?? []) if (h.store === s.name) for (const k of h.keys) tones[k] = h.tone ?? 'selected'
    for (const k of fresh) tones[k] ??= 'new'
    return { ...s, entries, tones }
  })
}

export function StoreCard({ s, show }) {
  return (
    <div className="absolute overflow-hidden rounded-lg border border-line-strong bg-surface-2" style={{ left: s.x, top: s.y, width: s.w }}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <svg viewBox="0 0 16 16" className="size-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="5" cy="8" r="3" />
          <path d="M8 8h7M12 8v3M14.5 8v2" />
        </svg>
        <span data-part={s.part} data-anchor="100,0" className="font-mono text-[13px] font-semibold text-ink">{s.name}</span>
        <span className="font-mono text-[11px] text-mute">{s.entries.length} keys</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_70px] border-b border-line bg-surface-3 font-mono text-[11px] font-medium text-ink">
        <span className="px-2.5 py-1">KEY</span>
        <span className="px-2.5 py-1">VALUE</span>
        <span className="px-2.5 py-1">TTL</span>
      </div>
      {s.entries.map(([key, value, ttl], i) => {
        const tone = show ? s.tones[key] : null
        const [space, ...rest] = String(key).split(':')
        const first = i === 0
        return (
          <div key={key} className={`grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_70px] border-b border-line/60 font-mono text-[13px] transition-colors duration-200 last:border-b-0 ${tone ? TONE[tone] : ''}`}>
            <span data-part={first ? s.keyPart : undefined} data-anchor="100,0" className="truncate px-2.5 py-1 text-ink">
              {rest.length ? (
                <>
                  <span data-part={first ? s.namespacePart : undefined} className="text-accent-soft">{space}:</span>
                  {rest.join(':')}
                </>
              ) : key}
            </span>
            <span data-part={first ? s.valuePart : undefined} data-anchor="100,0" className="truncate px-2.5 py-1 text-ink-2">{String(value)}</span>
            <span data-part={first ? s.ttlPart : undefined} data-anchor="100,0" className={`truncate px-2.5 py-1 ${ttl == null ? 'text-mute' : 'text-ink'}`}>{ttl == null ? 'none' : ttl}</span>
          </div>
        )
      })}
    </div>
  )
}
