// ─────────────────────────────────────────────────────────────────────────────
// ApiPanel — draws any API board from its `example` data:
// a request on the left, a response on the right, and a Send button.
//
// It tags parts automatically (method, url, endpoint, path_param, query_param,
// header, auth_token, rate_limit, retry_after, request_body, send,
// status_code, response_time, response_body, json), so seed data only has to
// say which ones to explain.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Code from './Code.jsx'

const METHOD_COLOR = { GET: 'text-ok border-ok/50', POST: 'text-hot border-hot/50', PUT: 'text-[#8ab4ff] border-[#8ab4ff]/50', PATCH: 'text-[#8ab4ff] border-[#8ab4ff]/50', DELETE: 'text-bad border-bad/50' }

const statusTone = (s) => (s < 300 ? 'bg-ok/15 text-ok border-ok/40' : s < 500 ? 'bg-warn/15 text-warn border-warn/40' : 'bg-bad/15 text-bad border-bad/40')

// Which part a header row explains.
function headerPart(name, used) {
  const n = name.toLowerCase()
  if (n === 'authorization') return 'auth_token'
  if (n.startsWith('x-ratelimit') && !used.has('rate_limit')) return 'rate_limit'
  if (n === 'retry-after') return 'retry_after'
  if (!used.has('header')) return 'header'
  return undefined
}

function HeaderRows({ headers }) {
  const used = new Set()
  if (!headers.length) return <p className="text-[12px] italic text-mute">no headers</p>
  return (
    <ul className="space-y-1 font-mono text-[12px]">
      {headers.map(([name, value]) => {
        const part = headerPart(name, used)
        if (part) used.add(part)
        return (
          <li key={name} className="flex min-w-0 gap-2">
            <span className="shrink-0 text-mute">{name}:</span>
            <span data-part={part} data-anchor={part ? '0,50' : undefined} className="truncate text-paper">
              {value}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Section({ title, children, aside }) {
  return (
    <div className="border-t border-line px-3.5 py-2.5 first:border-t-0">
      <div className="mb-1.5 flex items-center justify-between">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute">{title}</p>
        {aside}
      </div>
      {children}
    </div>
  )
}

export default function ApiPanel({ example, variant, mini }) {
  const keys = Object.keys(example.cases)
  const theCase = example.cases[variant] ?? example.cases[keys[0]]
  const req = { ...example.request, ...(theCase.request ?? {}) }
  const res = theCase.response
  const [phase, setPhase] = useState('done') // 'sending' | 'done'
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => setPhase('done'), [variant])

  function send() {
    setPhase('sending')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase('done'), Math.min(Math.max(res.ms, 250), 1200))
  }

  // Split the path into pieces so {params} can be tagged separately.
  const pieces = req.path.split(/(\{\w+\})/).filter(Boolean)
  const query = Object.entries(req.query ?? {})
  const queryText = query.map(([k, v]) => `${k}=${v}`).join('&')
  const methodTone = METHOD_COLOR[req.method] ?? 'text-paper border-line-strong'

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 text-[13px]">
      {/* Address bar: method + URL + Send */}
      <div className="flex items-center gap-2">
        <span data-part="method" data-anchor="100,0" className={`rounded-md border px-2.5 py-1.5 font-mono text-[13px] font-semibold ${methodTone}`}>
          {req.method}
        </span>
        <div data-part="url" data-anchor="0,0" className="flex min-w-0 flex-1 items-center overflow-hidden rounded-md border border-line-strong bg-ink-950 px-3 py-1.5 font-mono text-[13px]">
          <span data-part="base_url" className="shrink-0 text-mute">{req.base}</span>
          <span data-part="endpoint" data-anchor="12,100" className="shrink-0 text-paper">
            {pieces.map((piece, i) => {
              const m = piece.match(/^\{(\w+)\}$/)
              if (!m) return <span key={i}>{piece}</span>
              const value = req.params?.[m[1]]
              return value ? (
                <span key={i} data-part="path_param" data-anchor="50,0" className="rounded bg-callout/15 px-0.5 text-callout-soft">
                  {value}
                </span>
              ) : null
            })}
          </span>
          {queryText && (
            <span data-part="query_param" className="truncate text-[#8ab4ff]">
              ?{queryText}
            </span>
          )}
        </div>
        <button
          type="button"
          data-part="send"
          data-anchor="100,0"
          onClick={send}
          disabled={phase === 'sending'}
          className="rounded-md bg-paper px-4 py-1.5 text-[13px] font-semibold text-ink-950 transition-transform hover:bg-white active:scale-95 disabled:opacity-60"
        >
          {phase === 'sending' ? 'Sending…' : 'Send'}
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
        {/* Request */}
        <div className="flex min-h-0 flex-col rounded-lg border border-line bg-ink-850">
          <p className="border-b border-line px-3.5 py-2 text-[12.5px] font-semibold text-paper">Request</p>
          <Section title="Headers">
            <HeaderRows headers={req.headers ?? []} />
          </Section>
          <Section title="Body">
            {req.body ? (
              <div data-part="request_body" data-anchor="0,0" className="rounded border border-line bg-ink-950 px-2.5 py-1.5">
                <Code text={JSON.stringify(req.body, null, 2)} className="text-[12px]" />
              </div>
            ) : (
              <p className="text-[12px] italic text-mute">No body: {req.method} requests usually do not send one.</p>
            )}
          </Section>
        </div>

        {/* Response */}
        <div className="relative flex min-h-0 flex-col rounded-lg border border-line bg-ink-850">
          <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-1.5">
            <p className="text-[12.5px] font-semibold text-paper">Response</p>
            {phase === 'done' && (
              <div className="flex items-center gap-2">
                <span data-part="status_code" data-anchor="0,0" className={`rounded border px-1.5 py-0.5 font-mono text-[12px] font-semibold ${statusTone(res.status)}`}>
                  {res.status} {res.text}
                </span>
                <span data-part="response_time" data-anchor="100,0" className="font-mono text-[12px] text-mute">
                  {res.ms} ms
                </span>
              </div>
            )}
          </div>

          {phase === 'sending' ? (
            <div className="grid flex-1 place-items-center p-6">
              <div className="w-full max-w-[220px]">
                <p className="mb-2 text-center font-mono text-[12px] text-mute">waiting for the server…</p>
                <div className="h-1 overflow-hidden rounded-full bg-line">
                  <motion.div
                    className="h-full bg-callout"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: Math.min(Math.max(res.ms, 250), 1200) / 1000, ease: 'linear' }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <motion.div key={variant + phase} initial={mini ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <Section title="Headers">
                <HeaderRows headers={res.headers ?? []} />
              </Section>
              <Section
                title="Body"
                aside={
                  res.body ? (
                    <span data-part="json" data-anchor="100,0" className="rounded border border-line-strong px-1.5 font-mono text-[10.5px] text-soft">
                      JSON
                    </span>
                  ) : null
                }
              >
                {res.body ? (
                  <div data-part="response_body" data-anchor="100,0" className="rounded border border-line bg-ink-950 px-2.5 py-1.5">
                    <Code text={JSON.stringify(res.body, null, 2)} className="text-[12px]" />
                  </div>
                ) : (
                  <p className="text-[12px] italic text-mute">No body ({res.status} means “done, nothing to send back”).</p>
                )}
              </Section>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
