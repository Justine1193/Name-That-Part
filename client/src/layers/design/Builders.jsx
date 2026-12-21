// ─────────────────────────────────────────────────────────────────────────────
// Builders — the hands-on half of the Design guide.
//   WordSliders    drag a slider and watch both the card and the word change
//                  (cramped → airy, faded → readable…), with a prompt to copy
//   PromptBuilder  pick where, what's wrong, how it should feel and what to
//                  keep, and get one precise prompt
// ─────────────────────────────────────────────────────────────────────────────
import { useId, useState } from 'react'
import CopyButton from '../../components/board/CopyButton.jsx'
import { FIXES, SECTIONS, STYLES, TOPICS, WORDS } from './guide-data.js'
import { GuideHeading, Icon } from './GuideParts.jsx'

// ── Shared bits ──────────────────────────────────────────────────────────────
function CopyBox({ title = 'Tell your agent', text, children }) {
  return (
    <div className="rounded-lg bg-card px-4 pb-3.5 pt-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">{title}</h4>
        {text && <CopyButton text={text} className="-mr-2 border-2 border-ink bg-surface text-ink hover:bg-ink hover:text-surface" />}
      </div>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{text || children}</p>
    </div>
  )
}

function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border-2 px-3 py-1 text-[15px] font-semibold transition-colors ${on ? 'border-ink bg-ink text-surface' : 'border-line-strong text-ink hover:border-ink'}`}
    >
      {children}
    </button>
  )
}

// ── Word sliders ─────────────────────────────────────────────────────────────
// How readable gray text is on white: the WCAG contrast ratio.
function contrastOnWhite(gray) {
  const c = gray / 255
  const lin = c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  return 1.05 / (lin + 0.05)
}
const hex = (gray) => `#${gray.toString(16).padStart(2, '0').repeat(3)}`
const pick = (value, steps) => steps.find(([limit]) => value < limit)?.[1] ?? steps.at(-1)[1]

const SHADOWS = ['none', '0 2px 6px rgb(20 33 61 / 0.12)', '0 12px 24px -12px rgb(20 33 61 / 0.35)', '0 28px 48px -16px rgb(20 33 61 / 0.5)']

export function WordSliders() {
  const [pad, setPad] = useState(6)
  const [gray, setGray] = useState(190)
  const [size, setSize] = useState(14)
  const [radius, setRadius] = useState(0)
  const [shadow, setShadow] = useState(0)

  const ratio = contrastOnWhite(gray)
  const rows = [
    {
      label: 'Spacing (padding)', value: pad, set: setPad, min: 2, max: 40, unit: 'px',
      word: pick(pad, [[8, 'Cramped'], [16, 'Tight'], [28, 'Balanced'], [99, 'Airy']]),
    },
    {
      label: 'Text contrast', value: 255 - gray, set: (v) => setGray(255 - v), min: 20, max: 235, shown: `${ratio.toFixed(1)}:1`,
      word: pick(ratio, [[3, 'Faded (fails)'], [4.5, 'Low (fails for body text)'], [7, 'Readable (passes)'], [99, 'Strong (passes easily)']]),
    },
    {
      label: 'Title size', value: size, set: setSize, min: 12, max: 36, unit: 'px',
      word: pick(size / 13, [[1.2, 'Flat (no hierarchy)'], [1.6, 'Subtle hierarchy'], [2.2, 'Clear hierarchy'], [99, 'Dramatic (display size)']]),
    },
    {
      label: 'Corner radius', value: radius, set: setRadius, min: 0, max: 28, unit: 'px',
      word: pick(radius, [[1, 'Sharp corners'], [6, 'Slightly rounded'], [16, 'Rounded'], [99, 'Very round (soft)']]),
    },
    {
      label: 'Shadow (elevation)', value: shadow, set: setShadow, min: 0, max: 3, shown: ['none', 'small', 'medium', 'large'][shadow],
      word: ['Flat', 'Subtle shadow', 'Lifted (elevated)', 'Floating'][shadow],
    },
  ]
  const prompt = `Style the card with ${pad} px padding (${rows[0].word.toLowerCase()}), text color ${hex(gray)} on white (contrast ${ratio.toFixed(1)}:1), a ${size} px bold title (${rows[2].word.split(' (')[0].toLowerCase()}), ${radius} px corner radius (${rows[3].word.toLowerCase()}) and ${['no shadow', 'a small, subtle shadow', 'a medium soft shadow', 'a large floating shadow'][shadow]}.`

  return (
    <section aria-labelledby="design-sliders-h">
      <GuideHeading id="design-sliders-h" title="Drag to learn the words">
        Move a slider to change the card. The tag tells you what that look is called.
      </GuideHeading>
      <div className="mt-8 grid items-start gap-6 rounded-xl border-2 border-ink bg-surface p-5 lg:grid-cols-[minmax(0,1fr)_340px] sm:p-6">
        <div className="grid gap-5">
          {rows.map((row) => {
            const id = `slider-${row.label.split(' ')[0].toLowerCase()}`
            return (
              <div key={row.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <label htmlFor={id} className="text-[15px] font-extrabold text-ink">{row.label}</label>
                  <span className="flex items-baseline gap-2">
                    <span className="font-mono text-[13px] text-ink-2">{row.shown ?? `${row.value} ${row.unit}`}</span>
                    <span className="rounded-[4px] bg-accent px-2 py-0.5 text-[13px] font-extrabold text-on-accent">{row.word}</span>
                  </span>
                </div>
                <input
                  id={id}
                  type="range"
                  min={row.min}
                  max={row.max}
                  value={row.value}
                  aria-valuetext={`${row.shown ?? `${row.value} ${row.unit}`}, ${row.word}`}
                  onChange={(e) => row.set(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer"
                  style={{ accentColor: 'var(--color-accent)' }}
                />
              </div>
            )
          })}
        </div>
        <div className="grid gap-4">
          <div className="grid min-h-[300px] place-items-center rounded-lg bg-surface-2 p-6">
            <div className="w-full max-w-[240px] bg-white transition-all duration-150" style={{ padding: pad, borderRadius: radius, boxShadow: SHADOWS[shadow], border: shadow ? 'none' : '1px solid #d5dae1' }}>
              <div className="h-20 bg-[#dfe8e6]" style={{ borderRadius: Math.max(0, radius - 4) }} />
              <p className="mt-3 font-extrabold leading-tight text-ink" style={{ fontSize: size }}>Desk lamp</p>
              <p className="mt-1 text-[13px] leading-normal" style={{ color: hex(gray) }}>Warm, even light for late work at your desk.</p>
              <span className="mt-3 inline-block bg-shop px-3 py-1.5 text-[12px] font-bold text-white" style={{ borderRadius: Math.min(radius, 999) }}>Add to cart</span>
            </div>
          </div>
          <CopyBox text={prompt} />
        </div>
      </div>
    </section>
  )
}

// ── Prompt builder ───────────────────────────────────────────────────────────
function StyleSample({ s }) {
  return (
    <div
      aria-hidden="true"
      className="w-full"
      style={{ background: s.bg, color: s.ink, borderRadius: s.radius, border: s.border, boxShadow: s.shadow, padding: s.pad * 0.6, fontFamily: s.font, transform: s.tilt ? `rotate(${s.tilt}deg)` : undefined }}
    >
      <p style={{ fontWeight: s.weight, fontSize: s.size ? s.size * 0.75 : 15, letterSpacing: s.tracking, lineHeight: 1.1 }}>Desk lamp</p>
      <p style={{ fontSize: 10, opacity: 0.75, marginTop: 3 }}>Warm light for late work.</p>
      <span style={{ display: 'inline-block', marginTop: 6, padding: '3px 9px', fontSize: 10, fontWeight: 700, background: s.accent, color: s.accentInk ?? '#fff', borderRadius: s.btnRadius }}>Add to cart</span>
    </div>
  )
}

const KEEPS = ['the text', 'the colors', 'the layout', 'the images']

export function PromptBuilder({ problem, setProblem }) {
  const base = useId()
  const [where, setWhere] = useState('hero')
  const [style, setStyle] = useState(null)
  const [keep, setKeep] = useState(['the text'])

  const section = SECTIONS.find((s) => s.id === where)
  const fix = problem && FIXES[problem]
  const mood = STYLES.find((s) => s.id === style)
  const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0])
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1)

  let prompt = ''
  if (fix) prompt = `In ${section.name}, ${fix}.`
  if (mood) prompt += `${prompt ? ' ' : ''}${fix ? 'Give it' : `Restyle ${section.name} to have`} a ${mood.label.toLowerCase()} look: ${mood.words}.`
  if (prompt && keep.length) prompt += ` Keep ${list(keep)} the same.`
  prompt = prompt && cap(prompt)

  const checks = [
    ['Says where', true, `“${section.label}”, described so the agent can find it`],
    ['Names the problem with a design word', Boolean(fix), fix ? `“${WORDS.find((w) => w.id === problem).word}”` : 'pick what’s wrong in step 2'],
    ['Gives numbers or concrete style words', Boolean(fix || mood), 'px values and named techniques, not “make it nicer”'],
    ['Says what must not change', keep.length > 0, keep.length ? `keeps ${list(keep)}` : 'nothing protected, so the agent may change everything'],
  ]

  const step = 'text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink'
  return (
    <section aria-labelledby={`${base}-h`}>
      <GuideHeading id={`${base}-h`} title="Build a precise prompt">
        Pick where, what’s wrong and the feel you want. The prompt writes itself.
      </GuideHeading>
      <div className="mt-8 grid items-start gap-6 rounded-xl border-2 border-ink bg-surface p-5 lg:grid-cols-[minmax(0,1fr)_380px] sm:p-6">
        <div className="grid gap-7">
          <div role="group" aria-labelledby={`${base}-1`}>
            <h3 id={`${base}-1`} className={step}>1. Where</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SECTIONS.map((s) => <Chip key={s.id} on={where === s.id} onClick={() => setWhere(s.id)}>{s.label}</Chip>)}
            </div>
          </div>
          <div>
            <h3 className={step}><label htmlFor={`${base}-problem`}>2. What’s wrong</label></h3>
            {/* One grouped list instead of 16 chips: the same six topics as the word finder. */}
            <div className="relative mt-2.5 max-w-[440px]">
              <select
                id={`${base}-problem`}
                value={problem ?? ''}
                onChange={(e) => setProblem(e.target.value || null)}
                className="h-12 w-full cursor-pointer appearance-none rounded-lg border-2 border-ink bg-surface pl-3.5 pr-10 text-[16px] text-ink focus:shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-accent)_16%,transparent)]"
              >
                <option value="">Nothing, just a new style</option>
                {TOPICS.map((topic) => (
                  <optgroup key={topic} label={topic}>
                    {WORDS.filter((w) => w.topic === topic).map((w) => <option key={w.id} value={w.id}>{w.feel}</option>)}
                  </optgroup>
                ))}
              </select>
              <Icon name="chevron" className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 rotate-90 text-ink" />
            </div>
            {problem && <p className="mt-2 text-[13px] text-ink-2">Design word: <b className="font-semibold text-ink">{WORDS.find((w) => w.id === problem).word}</b></p>}
          </div>
          <div role="group" aria-labelledby={`${base}-3`}>
            <h3 id={`${base}-3`} className={step}>3. How it should feel <span className="font-semibold normal-case tracking-normal text-mute">(optional)</span></h3>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={style === s.id}
                  onClick={() => setStyle(style === s.id ? null : s.id)}
                  className={`flex flex-col gap-2.5 rounded-lg border-2 p-2.5 text-left transition-colors ${style === s.id ? 'border-accent bg-card' : 'border-line hover:border-ink'}`}
                >
                  <div className="grid h-[92px] place-items-center overflow-hidden rounded-md bg-surface-2 p-2"><StyleSample s={s.sample} /></div>
                  <span>
                    <span className="block text-[15px] font-extrabold text-ink">{s.label}</span>
                    <span className="block text-[13px] text-mute">also: {s.also}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby={`${base}-4`}>
            <h3 id={`${base}-4`} className={step}>4. Keep the same</h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {KEEPS.map((k) => <Chip key={k} on={keep.includes(k)} onClick={() => setKeep(keep.includes(k) ? keep.filter((x) => x !== k) : [...keep, k])}>{cap(k.replace('the ', ''))}</Chip>)}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:sticky lg:top-28">
          <CopyBox text={prompt}>
            <span className="text-ink-2">Pick what’s wrong (step 2) or how it should feel (step 3).</span>
          </CopyBox>
          <details className="group border-t border-line pt-3">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-md py-1 text-[15px] font-semibold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
              Why this prompt works
              <Icon name="chevron" className="size-4 transition-transform group-open:rotate-90" />
            </summary>
            <ul className="mt-2 grid gap-2">
              {checks.map(([label, ok, detail]) => (
                <li key={label} className="flex gap-2.5 text-[15px]">
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${ok ? 'bg-ok text-white' : 'bg-surface-3 text-mute'}`} aria-hidden="true"><Icon name={ok ? 'check' : 'dash'} className="size-3" strokeWidth={2.5} /></span>
                  <span>
                    <span className="font-semibold text-ink">{label}</span>
                    <span className="block text-ink-2">{detail}</span>
                  </span>
                  <span className="sr-only">{ok ? 'done' : 'missing'}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  )
}
