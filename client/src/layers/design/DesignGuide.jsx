// ─────────────────────────────────────────────────────────────────────────────
// DesignGuide — under the landing page on the Design line: four ways to learn
// to say design things precisely, opened by a short line map of its own.
//   WordFinder  "I don't know the word for it": pick what you see on the left,
//               get the word, watch the change and copy a prompt on the right
//   WordSliders / PromptBuilder   see Builders.jsx
//   RuleViewer  rules good pages follow: a list, and one rule large with a
//               bad and a good picture
// Content: guide-data.js. Pictures: Mini.jsx. Shared bits: GuideParts.jsx.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import CopyButton from '../../components/board/CopyButton.jsx'
import { MiniCard, MiniHero, changes } from './Mini.jsx'
import { RULES, TOPICS, WORDS } from './guide-data.js'
import { PromptBuilder, WordSliders } from './Builders.jsx'
import { GuideHeading, GuideMap, Icon } from './GuideParts.jsx'

const EASE = [0.22, 1, 0.36, 1]
const LABEL = 'text-[13px] font-extrabold uppercase tracking-[0.08em]'

// A labelled picture. `zoom` enlarges the drawing without re-drawing it, so
// small details (three buttons instead of one) are easy to see.
function Picture({ kind, props, label, tone, zoom = 1 }) {
  const tag = { bad: 'bg-bad/10 text-bad', good: 'bg-ok/10 text-ok' }[tone]
  return (
    <figure className="flex min-w-0 flex-col">
      <figcaption className={`self-start rounded-[4px] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] ${tag}`}>{label}</figcaption>
      <div className="mt-2 grid min-h-[260px] flex-1 place-items-center overflow-hidden rounded-lg bg-surface-2 p-4">
        <div className="grid w-full place-items-center" style={{ zoom }}>
          {kind === 'hero' ? <MiniHero {...props} /> : <MiniCard {...props} />}
        </div>
      </div>
    </figure>
  )
}

function AgentBox({ text, instead }) {
  return (
    <div className="rounded-lg bg-card px-4 pb-3.5 pt-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <h4 className={`${LABEL} text-ink`}>Tell your agent</h4>
        <CopyButton text={text} className="-mr-2 border-2 border-ink bg-surface text-ink hover:bg-ink hover:text-surface" />
      </div>
      {instead && <p className="mt-1.5 text-[13px] text-ink-2">Instead of “{instead}”, say:</p>}
      <p className="mt-1 text-[15px] leading-relaxed text-ink">{text}</p>
    </div>
  )
}

// ── "I don't know the word for it" ───────────────────────────────────────────
// A tiny drawing per topic, so the six groups can be told apart at a glance.
const TOPIC_PATHS = {
  Spacing: 'M3 8h10M3 8l2-2M3 8l2 2M13 8l-2-2M13 8l-2 2',
  Hierarchy: 'M3 4h10M3 8h6M3 12h4',
  'Color & contrast': 'M8 2a6 6 0 100 12zM8 2a6 6 0 010 12',
  Type: 'M2 13l3.5-9L9 13M3.3 10h4.4M11 9.5a2 2 0 104 0v3.5M15 9.5a2 2 0 00-4 0',
  'Alignment & layout': 'M3 2v12M6 4h7M6 8h4M6 12h6',
  Style: 'M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z',
}
function TopicIcon({ topic }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TOPIC_PATHS[topic]} />
    </svg>
  )
}

// The one authored moment of this section: each time you pick something the
// picture starts as what you have and glides into what you want (every size,
// colour and corner moves; see `glide` in Mini.jsx). Before / After flips it.
function BeforeAfter({ word }) {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(reduce ? 'after' : 'before')
  const timer = useRef(null)
  const play = () => {
    clearTimeout(timer.current)
    if (reduce) return setStage('after')
    setStage('before')
    timer.current = setTimeout(() => setStage('after'), 1000)
  }
  useEffect(() => {
    play()
    return () => clearTimeout(timer.current)
  }, [word.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const after = stage === 'after'
  const diff = changes(word.kind, word.before, word.after)

  return (
    <div className="grid gap-5 text-left xl:grid-cols-[minmax(0,1fr)_250px]">
      <div className="relative grid min-h-[320px] place-items-center rounded-lg bg-surface-2 p-6">
        <span className={`absolute left-3 top-3 rounded-[4px] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors duration-300 ${after ? 'bg-accent text-on-accent' : 'bg-surface-3 text-ink-2'}`}>
          {after ? 'What you want' : 'What you have'}
        </span>
        {word.kind === 'hero' ? <MiniHero {...(after ? word.after : word.before)} /> : <MiniCard {...(after ? word.after : word.before)} />}
      </div>

      <div className="flex flex-col">
        <div role="group" aria-label="Show the picture" className="grid grid-cols-2 rounded-full border-2 border-ink p-1">
          {[['before', 'Before'], ['after', 'After']].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={stage === value}
              onClick={() => { clearTimeout(timer.current); setStage(value) }}
              className="relative rounded-full py-1.5 text-[15px] font-extrabold"
            >
              {stage === value && <motion.span layoutId="ba-pill" transition={{ duration: reduce ? 0 : 0.3, ease: EASE }} className="absolute inset-0 rounded-full bg-ink" />}
              <span className={`relative transition-colors ${stage === value ? 'text-surface' : 'text-ink'}`}>{label}</span>
            </button>
          ))}
        </div>

        <h4 className={`mt-5 ${LABEL} text-ink`}>What changed</h4>
        <ul className="mt-2 grid gap-2">
          {diff.map(([label, from, to]) => (
            <li key={label} className="rounded-lg border border-line bg-surface px-3 py-2">
              <span className="block text-[13px] font-semibold text-mute">{label}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[15px]">
                <span className={`transition-colors duration-300 ${after ? 'text-mute line-through decoration-1' : 'font-semibold text-ink'}`}>{from}</span>
                <Icon name="arrow" className="size-3.5 shrink-0 text-mute" />
                <span className={`transition-colors duration-300 ${after ? 'font-semibold text-ink' : 'text-mute'}`}>{to}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function WordFinder({ onBuild }) {
  const inputId = useId()
  const reduce = useReducedMotion()
  const [query, setQuery] = useState('')
  const [pickedId, setPickedId] = useState(WORDS[0].id)
  const resultRef = useRef(null)

  // Every word typed must appear in what people say, the feeling, or the word.
  const matches = useMemo(() => {
    const parts = query.toLowerCase().split(/\s+/).filter(Boolean)
    return WORDS.filter((w) => parts.every((p) => [w.feel, w.word, w.topic, ...w.says].join(' ').toLowerCase().includes(p)))
  }, [query])
  const picked = WORDS.find((w) => w.id === pickedId)
  const groups = TOPICS.map((topic) => [topic, matches.filter((w) => w.topic === topic)]).filter(([, list]) => list.length)

  function choose(id) {
    setPickedId(id)
    // When the answer sits below the list (narrow screens), bring it into view.
    const top = resultRef.current?.getBoundingClientRect().top ?? 0
    if (top > window.innerHeight * 0.75) resultRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section aria-labelledby={`${inputId}-h`}>
      <GuideHeading id={`${inputId}-h`} title="I don’t know the word for it">
        Pick what bothers you, or type it. You get the design word, see the change, and copy a prompt.
      </GuideHeading>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Left: describe it or pick it. It stays in view while the answer is read. */}
        <div className="lg:sticky lg:top-28">
          <form role="search" onSubmit={(e) => { e.preventDefault(); if (matches[0]) choose(matches[0].id) }} className="relative">
            <label htmlFor={inputId} className="sr-only">Describe what you see</label>
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute"><Icon name="search" className="size-[18px]" /></span>
            <input
              id={inputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="It looks… crowded, plain"
              autoComplete="off"
              className="h-12 w-full rounded-full border-2 border-ink bg-surface pl-11 pr-24 text-[16px] text-ink placeholder:text-mute focus:shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-accent)_16%,transparent)]"
            />
            <button type="submit" disabled={!matches.length} className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-ink px-4 text-[15px] font-extrabold text-surface transition-colors hover:bg-accent hover:text-on-accent disabled:cursor-not-allowed disabled:bg-line-strong">
              Find it
            </button>
          </form>

          <div className="mt-3 overflow-hidden rounded-xl border-2 border-ink bg-surface lg:max-h-[calc(100dvh-14rem)] lg:overflow-y-auto">
            <p className={`border-b border-line px-4 py-2.5 ${LABEL} text-mute`} aria-live="polite">
              {query ? `${matches.length} match${matches.length === 1 ? '' : 'es'}` : 'Or pick what you see'}
            </p>
            {groups.map(([topic, list]) => (
              <div key={topic} role="group" aria-labelledby={`${inputId}-${topic}`} className="border-b border-line px-2 pb-2 pt-2.5 last:border-b-0">
                <h3 id={`${inputId}-${topic}`} className={`flex items-center gap-2 px-2 pb-1 ${LABEL} text-ink`}>
                  <span className="grid size-6 place-items-center rounded-md bg-card text-accent-soft"><TopicIcon topic={topic} /></span>
                  {topic}
                </h3>
                <ul>
                  {list.map((w) => {
                    const on = pickedId === w.id
                    const best = query && matches[0]?.id === w.id
                    return (
                      <li key={w.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => choose(w.id)}
                          className={`group flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-[15px] transition-colors ${on ? 'bg-card font-semibold text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
                        >
                          {w.feel}
                          {best && !on ? (
                            <kbd className="shrink-0 rounded border border-line-strong px-1.5 font-mono text-[11px] text-mute">Enter</kbd>
                          ) : (
                            <Icon name="chevron" className={`size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${on ? 'text-accent-soft' : 'text-line-strong'}`} />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            {matches.length === 0 && (
              <p className="px-4 py-4 text-[15px] text-ink-2">
                Nothing matches “{query}” yet. Try{' '}
                {['messy', 'plain', 'hard to read'].map((s, i) => (
                  <span key={s}>
                    {i > 0 && (i === 2 ? ' or ' : ', ')}
                    <button type="button" onClick={() => setQuery(s)} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">{s}</button>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </div>

        {/* Right: the answer */}
        <div ref={resultRef} className="min-w-0 scroll-mt-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={picked.id}
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="rounded-xl border-2 border-ink bg-surface p-5 text-center sm:p-8"
            >
              <p className="inline-flex rounded-full bg-surface-3 px-4 py-1.5 text-[15px] text-ink-2">
                You said&nbsp;<b className="font-semibold text-ink">“{picked.feel}”</b>
              </p>
              <Icon name="down" className="mx-auto mt-2 size-5 text-accent" />
              <h3 className="mt-1 text-balance text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[40px]">
                <span className="sr-only">The design word is </span>
                {picked.word}
              </h3>
              <p className="mx-auto mt-2 max-w-[40rem] text-[16px] leading-relaxed text-ink-2">{picked.meaning}</p>

              <div className="mt-7"><BeforeAfter word={picked} /></div>

              <div className="mt-7"><AgentBox text={picked.prompt} instead={picked.vague} /></div>
              <button
                type="button"
                onClick={() => onBuild(picked.id)}
                className="group mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-[15px] font-extrabold text-ink transition-colors hover:bg-ink hover:text-surface"
              >
                Add where it is and the look you want
                <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

// ── Rules ────────────────────────────────────────────────────────────────────
// Same pattern as the word finder: the list on the left, one rule large on
// the right, so the two pictures are big enough to compare.
function RuleViewer() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const viewRef = useRef(null)
  const rule = RULES[index]
  const code = (i) => `R-${String(i + 1).padStart(2, '0')}`

  function show(i) {
    setIndex(i)
    const top = viewRef.current?.getBoundingClientRect().top ?? 0
    if (top > window.innerHeight * 0.75) viewRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section aria-labelledby="design-rules-h">
      <GuideHeading id="design-rules-h" title="Rules good pages follow">
        Ten rules good landing pages keep, each with a page that breaks it and one that follows it.
      </GuideHeading>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <nav aria-label="Rules" className="overflow-hidden rounded-xl border-2 border-ink bg-surface lg:sticky lg:top-28">
          <ol className="p-2">
            {RULES.map((r, i) => {
              const on = i === index
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-current={on ? 'true' : undefined}
                    onClick={() => show(i)}
                    className={`group flex min-h-10 w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-[15px] transition-colors ${on ? 'bg-card font-semibold text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'}`}
                  >
                    <span className={`w-9 shrink-0 font-mono text-[11px] font-medium ${on ? 'text-accent-soft' : 'text-mute'}`}>{code(i)}</span>
                    <span className="flex-1">{r.title}</span>
                    <Icon name="chevron" className={`size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${on ? 'text-accent-soft' : 'text-line-strong'}`} />
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div ref={viewRef} className="min-w-0 scroll-mt-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={rule.id}
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="rounded-xl border-2 border-ink bg-surface p-5 sm:p-8"
            >
              <p className="font-mono text-[13px] font-medium text-accent-soft">{code(index)}</p>
              <h3 className="mt-1 text-balance text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{rule.title}</h3>
              <p className="mt-2 max-w-[40rem] text-[16px] leading-relaxed text-ink-2">{rule.why}</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <Picture kind={rule.kind} props={rule.bad} label="Breaks it" tone="bad" zoom={rule.kind === 'hero' ? 1.3 : 1.15} />
                <Picture kind={rule.kind} props={rule.good} label="Follows it" tone="good" zoom={rule.kind === 'hero' ? 1.3 : 1.15} />
              </div>
              <div className="mt-6"><AgentBox text={rule.prompt} /></div>
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => show(index - 1)}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-[15px] font-extrabold text-ink transition-colors hover:bg-ink hover:text-surface disabled:cursor-not-allowed disabled:border-line disabled:text-mute disabled:hover:bg-transparent"
                >
                  <Icon name="arrow" className="size-4 rotate-180" />
                  Previous
                </button>
                <span className="text-[13px] text-mute">{index + 1} of {RULES.length}</span>
                <button
                  type="button"
                  disabled={index === RULES.length - 1}
                  onClick={() => show(index + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[15px] font-extrabold text-surface transition-colors hover:bg-accent hover:text-on-accent disabled:cursor-not-allowed disabled:bg-line-strong"
                >
                  Next rule
                  <Icon name="arrow" className="size-4" />
                </button>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

export default function DesignGuide() {
  const [tool, setTool] = useState('finder')
  const [problem, setProblem] = useState('hierarchy')
  const reduce = useReducedMotion()
  const topRef = useRef(null)
  function open(id) {
    setTool(id)
    const top = topRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) topRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }
  // "Add where it is…" in the word finder opens the prompt builder with the
  // same problem already chosen.
  function build(id) {
    setProblem(id)
    open('builder')
  }
  const tools = {
    finder: <WordFinder onBuild={build} />,
    sliders: <WordSliders />,
    builder: <PromptBuilder problem={problem} setProblem={setProblem} />,
    rules: <RuleViewer />,
  }
  return (
    <div ref={topRef} className="mx-auto mt-16 max-w-[1290px] scroll-mt-28 border-t-2 border-ink pt-12">
      <GuideHeading title="Say it like a designer">
        Learn the words for how a page looks, then turn them into prompts. Pick a tool:
      </GuideHeading>
      <GuideMap current={tool} onPick={open} />
      <div id={`panel-${tool}`} role="tabpanel" aria-labelledby={`tab-${tool}`} className="mt-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tool}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            {tools[tool]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
