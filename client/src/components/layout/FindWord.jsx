// ─────────────────────────────────────────────────────────────────────────────
// FindWord — "What's it called?" Search every name on the site by its word or
// by a plain description, then jump to it on its live screen.
//   Open it with the button in the header or the / key.
//   ↑ ↓ choose, Enter goes there, Escape closes.
// It is a real <dialog>, so the browser keeps the keyboard inside it.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../../api.js'
import { useApi } from '../../lib/useApi.js'
import { makeIndex, search } from '../../lib/search.js'
import { buildTerms } from '../inspector/index.js'
import { LAYERS, termLink } from '../../layers/layers.js'
import { ErrorBlock } from './States.jsx'

const OPEN = 'name-that-part:find-word'
// Any page can open the search, e.g. the big field on the start page.
export const openFindWord = () => window.dispatchEvent(new Event(OPEN))

const EXAMPLES = ['three lines menu', 'popup', 'gray loading boxes', 'gap between columns', 'undo a deploy']

const Glass = ({ className }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.5 10.5 14 14" />
  </svg>
)

function Results({ text, setText, onGo }) {
  const { data, error, loading, reload } = useApi((opts) => api.terms(opts), ['terms'])
  const [active, setActive] = useState(0)
  const id = useId()
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const index = useMemo(
    () =>
      makeIndex(
        LAYERS.map((layer) => ({ layer, terms: buildTerms(data?.find((c) => c.slug === layer.category)?.boards ?? [], layer.letter) })),
      ),
    [data],
  )
  const results = useMemo(() => search(index, text), [index, text])
  const at = Math.min(active, results.length - 1)
  useEffect(() => setActive(0), [text])
  useEffect(() => {
    listRef.current?.children[at]?.scrollIntoView({ block: 'nearest' })
  }, [at])

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      if (results.length) setActive((at + step + results.length) % results.length)
    } else if (e.key === 'Enter' && results[at]) {
      e.preventDefault()
      onGo(results[at])
    }
  }

  const typed = text.trim().length > 0
  return (
    <>
      <div className="flex items-center gap-3 border-b-2 border-ink px-4 focus-within:border-accent">
        <Glass className="size-5 shrink-0 text-ink" />
        <input
          ref={inputRef}
          autoFocus
          type="text"
          role="combobox"
          aria-label="What’s it called? Type its name or describe it"
          aria-expanded={results.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={results.length ? `${id}-${at}` : undefined}
          autoComplete="off"
          spellCheck="false"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type its name, or describe it"
          className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none! placeholder:text-mute"
        />
        <form method="dialog">
          <button className="rounded-full border-2 border-ink/25 px-2.5 py-0.5 text-[13px] font-bold text-ink hover:border-ink">Close</button>
        </form>
      </div>

      <div className="min-h-0 overflow-y-auto p-2">
        {error && <ErrorBlock error={error} onRetry={reload} />}
        {!typed && (
          <div className="px-2 py-3">
            <p className="text-[15px] text-ink-2">Don’t know the word? Say what it looks like or what it does.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((e) => (
                <li key={e}>
                  <button
                    type="button"
                    onClick={() => {
                      setText(e)
                      inputRef.current?.focus()
                    }}
                    className="rounded-full border-2 border-ink/25 px-3 py-1 text-[15px] font-semibold text-ink hover:border-ink"
                  >
                    {e}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {typed && loading && !data && <p className="px-2 py-4 text-[15px] text-ink-2">Loading the names…</p>}
        {typed && data && results.length === 0 && (
          <p className="px-2 py-4 text-[15px] leading-relaxed text-ink-2">Nothing matches “{text.trim()}”. Try fewer words, like its shape or what it does.</p>
        )}
        <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label="Matching parts">
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              onPointerMove={() => i !== at && setActive(i)}
              onClick={() => onGo(r)}
              className={`flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2.5 ${i === at ? 'bg-surface-3' : ''}`}
            >
              <span aria-hidden="true" className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-4 bg-surface text-[11px] font-extrabold text-ink" style={{ borderColor: r.layer.color }}>
                {r.layer.letter}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[16px] font-extrabold text-ink">{r.term}</span>
                  <span className="text-[13px] text-mute">{r.part ? `${r.board.title}, ${r.layer.title}` : `Whole component, ${r.layer.title}`}</span>
                </span>
                <span className="mt-0.5 line-clamp-2 text-[15px] leading-snug text-ink-2">{r.meaning}</span>
              </span>
              {r.code && <span className="mt-1 hidden shrink-0 font-mono text-[13px] text-mute sm:block">{r.code}</span>}
            </li>
          ))}
        </ul>
        <p className="sr-only" role="status">{typed && data ? `${results.length} results` : ''}</p>
      </div>
      {results.length > 0 && <p className="hidden border-t border-line bg-surface-2 px-4 py-2 text-[13px] text-ink-2 sm:block">Press Enter to see it on the live screen.</p>}
    </>
  )
}

export default function FindWord() {
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const show = () => {
      if (dialog.current?.open) return
      setText('')
      setOpen(true)
      dialog.current?.showModal()
    }
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      show()
    }
    window.addEventListener(OPEN, show)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener(OPEN, show)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  function go(result) {
    dialog.current?.close()
    navigate(termLink(result.layer, result.id))
  }

  return (
    <>
      <button
        type="button"
        onClick={openFindWord}
        aria-label="Find a word"
        aria-keyshortcuts="/"
        title="Find a word ( / )"
        className="inline-flex size-9 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-ink text-[15px] font-extrabold text-ink transition-colors hover:bg-ink hover:text-surface lg:h-auto lg:w-auto lg:px-3.5 lg:py-1.5"
      >
        <Glass className="size-4" />
        <span className="hidden lg:inline">Find a word</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Find a word"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} // a click on the backdrop
        className="find-word mx-auto mt-[10vh] max-h-[76vh] w-[min(640px,calc(100vw-24px))] overflow-hidden rounded-xl border-2 border-ink bg-surface p-0 text-ink"
      >
        {open && (
          <div className="flex max-h-[calc(76vh-4px)] flex-col">
            <Results text={text} setText={setText} onGo={go} />
          </div>
        )}
      </dialog>
    </>
  )
}
