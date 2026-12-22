// /  — the start page. Says what the site does in one line, shows it working
// in a short loop (point → name → copy), and lets the visitor pick where to
// start on the line of six layers.
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import { api } from '../api.js'
import { useApi } from '../lib/useApi.js'
import { LAYERS } from '../layers/layers.js'
import { useProgress } from '../lib/progress.js'
import { useTitle } from '../lib/hooks.js'
import { openFindWord } from '../components/layout/FindWord.jsx'
import ExtensionDemo from '../components/ExtensionDemo.jsx'

const FRONTEND = '#e3412b'

// What each layer is, in a few words a beginner understands.
const BLURB = {
  design: 'How a page should look and move, and the words to ask for it.',
  frontend: 'The buttons, menus and forms people touch.',
  api: 'How the app asks the server for data.',
  backend: 'What the server does with a request.',
  database: 'Where the data lives: SQL and NoSQL.',
  hosting: 'How the app gets online.',
}

const STEPS = ['Point at any piece', 'See what it’s called', 'Copy a precise prompt']

// The site in one loop: the pointer moves to the button, a sign names it,
// then the prompt for your AI agent is copied. Reduced motion: the last frame.
function Demo() {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(reduce ? 2 : 0)
  useEffect(() => {
    if (reduce) return setStep(2)
    const times = [1400, 1800, 2600] // how long each step stays
    const id = setTimeout(() => setStep((s) => (s + 1) % 3), times[step])
    return () => clearTimeout(id)
  }, [step, reduce])

  const named = step >= 1
  const copied = step === 2
  return (
    <figure className="min-w-0">
      <div aria-hidden="true" className="relative rounded-xl border-2 border-ink bg-surface p-6 pb-8">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="mt-6 max-w-[300px]">
          <p className="text-[13px] font-semibold text-ink">Email</p>
          <div className="mt-1.5 h-10 rounded-lg border-2 border-line-strong bg-surface px-3 text-[15px] leading-9 text-mute">you@example.com</div>
          <div className="relative mt-14 inline-block">
            {/* the sign and its post */}
            <motion.div
              initial={false}
              animate={{ clipPath: named ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
              transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -top-11 left-0 flex items-center gap-2 whitespace-nowrap rounded-[6px] py-1 pl-2.5 pr-1.5 text-white shadow-[0_4px_10px_rgb(20_33_61/0.22)]"
              style={{ background: FRONTEND }}
            >
              <span className="text-[15px] font-extrabold leading-tight">Button label</span>
              <span className="rounded-[3px] bg-white px-1.5 py-px font-mono text-[11px] font-medium" style={{ color: '#b42a19' }}>F-10</span>
            </motion.div>
            <motion.span
              initial={false}
              animate={{ scaleY: named ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.15 }}
              className="absolute -top-3 left-3 block h-3 w-[3px] origin-bottom"
              style={{ background: FRONTEND }}
            />
            <span
              className="block rounded-lg bg-ink px-5 py-2.5 text-[15px] font-extrabold text-surface transition-[outline-color] duration-200"
              style={{ outline: `3px solid ${named ? FRONTEND : 'transparent'}`, outlineOffset: 3 }}
            >
              Save changes
            </span>
            {/* the pointer: comes in from the lower right and stops on the button */}
            <motion.svg
              viewBox="0 0 16 20"
              className="absolute left-0 top-0 size-6 drop-shadow-[0_2px_2px_rgb(20_33_61/0.3)]"
              initial={false}
              animate={step === 0 ? { x: 230, y: 70 } : { x: 92, y: 22 }}
              transition={{ duration: reduce ? 0 : 1.1, ease: [0.65, 0, 0.35, 1] }}
            >
              <path d="M1 1l13 9-6 1.2 3.4 6.6-2.6 1.3L5.4 12.4 1 16.5z" fill="#fff" stroke="#14213d" strokeWidth="1.5" strokeLinejoin="round" />
            </motion.svg>
          </div>
        </div>

        {/* the prompt, copied */}
        <motion.div
          initial={false}
          animate={{ opacity: copied ? 1 : 0, y: copied ? 0 : 8 }}
          transition={{ duration: reduce ? 0 : 0.3 }}
          className="mt-6 rounded-lg bg-[#fdecea] px-4 pb-3 pt-2"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">Tell your agent</p>
            <span className="rounded-full border-2 border-ink bg-ink px-2.5 py-0.5 text-[11px] font-bold text-surface">Copied</span>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-ink">Change the primary button label to “Save changes” (a verb + what it acts on).</p>
        </motion.div>
      </div>

      {/* the three steps, following the loop */}
      <figcaption>
        <ol className="mt-4 grid grid-cols-3 gap-2">
          {STEPS.map((label, i) => (
            <li key={label} className={`flex items-start gap-2 text-[13px] leading-snug transition-colors duration-300 sm:text-[15px] ${i === step ? 'font-semibold text-ink' : 'text-mute'}`}>
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full border-[3px] text-[11px] font-extrabold transition-colors duration-300 ${i === step ? 'border-[#e3412b] bg-surface text-ink' : 'border-line-strong bg-surface text-mute'}`}
              >
                {i + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  )
}

// The six layers as stops on one line, top to bottom: from how a page looks
// to where the app runs. Each stop opens its layer.
function Route() {
  const categories = useApi((opts) => api.categories(opts), ['categories'])
  const { found } = useProgress()
  // "12 of 87 names found" once you have started a layer, else its size
  const note = Object.fromEntries(
    (categories.data ?? []).map((c) => {
      const mine = Math.min(found[c.slug]?.length ?? 0, c.partCount ?? 0)
      return [c.slug, mine ? `${mine} of ${c.partCount} names found` : c.partCount ? `${c.partCount} names` : '']
    }),
  )
  return (
    <ol className="relative mx-auto mt-6 max-w-[760px]">
      {LAYERS.map((l, i) => (
        <li key={l.route} className="relative">
          {/* this stop's stretch of the line */}
          {i < LAYERS.length - 1 && <span aria-hidden="true" className="absolute left-[27px] top-[46px] h-[calc(100%-20px)] w-1.5 rounded-full" style={{ background: l.color }} />}
          <Link to={`/learn/${l.route}`} className="group relative flex items-center gap-5 rounded-xl px-3 py-3.5 transition-colors hover:bg-surface">
            <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-[5px] bg-surface text-[15px] font-extrabold text-ink transition-transform duration-150 group-hover:scale-110" style={{ borderColor: l.color }}>
              {l.letter}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className="text-[24px] font-extrabold leading-tight text-ink">{l.title}</span>
                {note[l.category] && <span className="text-[13px] font-semibold text-mute">{note[l.category]}</span>}
              </span>
              <span className="mt-0.5 block text-[16px] text-ink-2">{BLURB[l.route]}</span>
            </span>
            <svg viewBox="0 0 16 16" className="size-5 shrink-0 text-line-strong transition-[color,transform] group-hover:translate-x-1 group-hover:text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export default function HomePage() {
  useTitle()
  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-20 pt-12 sm:px-6 lg:pt-16">
      <section className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)]">
        <div>
          <h1 className="text-balance text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink">
            Learn what every part of an app is called.
          </h1>
          <p className="mt-5 max-w-[34rem] text-[20px] leading-relaxed text-ink-2">
            Point at any piece of a working app to see its name. Then tell a developer or an AI agent exactly what to change.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/learn/frontend" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[16px] font-extrabold text-surface transition-colors hover:bg-[#e3412b]">
              Start with the Frontend
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
            </Link>
            <a href="#where" className="text-[16px] font-semibold text-ink underline decoration-line-strong decoration-2 underline-offset-[6px] hover:decoration-ink">
              Or choose where to start
            </a>
          </div>
          <button type="button" onClick={openFindWord} className="mt-8 flex h-12 w-full max-w-[30rem] items-center gap-3 rounded-lg border-2 border-line-strong bg-surface px-3.5 text-left text-[16px] text-mute transition-colors hover:border-ink">
            <svg viewBox="0 0 16 16" className="size-[18px] shrink-0 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5 14 14" /></svg>
            <span className="min-w-0 flex-1 truncate">What’s it called? Try “three lines menu”</span>
          </button>
          <p className="mt-6 text-[15px] text-mute">Free. No account. Made for beginners.</p>
          <Link to="/extension" className="group mt-5 inline-flex items-center gap-3 rounded-full border-2 border-line-strong bg-surface py-1.5 pl-1.5 pr-4 text-[15px] text-ink-2 transition-colors hover:border-ink hover:text-ink">
            <span className="grid size-7 place-items-center rounded-full bg-ink">
              <svg viewBox="0 0 40 24" className="w-4" aria-hidden="true"><rect y="9" width="40" height="6" rx="3" fill="#e3412b" /><circle cx="26" cy="12" r="7" fill="#fff" /></svg>
            </span>
            <span><b className="font-extrabold text-ink">New:</b> name the parts of any website</span>
            <svg viewBox="0 0 16 16" className="size-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
          </Link>
        </div>
        <Demo />
      </section>

      <section id="where" aria-labelledby="where-h" className="mt-24 scroll-mt-28">
        <h2 id="where-h" className="text-center text-[30px] font-extrabold tracking-[-0.02em] text-ink">Where do you want to start?</h2>
        <p className="mx-auto mt-2 max-w-[36rem] text-center text-[16px] text-ink-2">An app is one line, from what you see down to where it runs. Pick any stop.</p>
        <Route />
      </section>

      <section aria-labelledby="ext-h" className="mt-24 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <div>
          <h2 id="ext-h" className="text-balance text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-ink">Use it on any website</h2>
          <p className="mt-3 max-w-[34rem] text-[16px] leading-relaxed text-ink-2">
            The free browser extension brings the same signs to real sites. Open any page, click the button, and point at a menu, a card or a pricing table to learn what it’s called.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to="/extension" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[16px] font-extrabold text-surface transition-colors hover:bg-[#e3412b]">
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" /></svg>
              Get the extension
            </Link>
            <span className="text-[15px] text-mute">For Chrome and Edge</span>
          </div>
        </div>
        <ExtensionDemo caption={false} />
      </section>

      <section className="mx-auto mt-20 flex max-w-[760px] flex-col items-start gap-4 rounded-xl border-2 border-ink bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[20px] font-extrabold text-ink">Already know the basics?</h2>
          <p className="mt-1 text-[15px] text-ink-2">Answer 10 questions, or find the parts on a live screen.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/quiz" className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-ink px-5 text-[15px] font-extrabold text-surface hover:bg-ink-2">Take the quiz</Link>
          <Link to="/learn/frontend?play" className="inline-flex h-10 items-center whitespace-nowrap rounded-full border-2 border-ink px-5 text-[15px] font-extrabold text-ink hover:bg-ink hover:text-surface">Play “Find it”</Link>
        </div>
      </section>
    </div>
  )
}
