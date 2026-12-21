// The sections of Shopco's landing page, top to bottom. Each section is one
// Design board (data-board) and its pieces are parts (data-part).
// "@2xl:" / "@3xl:" are container queries: they follow the width of the
// page's window (Desktop / Phone switch), not your browser.
import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const PAD = 'h-16 @2xl:h-24' // section padding: 64 px on phones, 96 px on desktop
const guideFill = 'bg-accent/10 outline outline-1 -outline-offset-1 outline-dashed outline-accent/50'

// ── Layout guides ────────────────────────────────────────────────────────────
// The page-layout parts are invisible pieces that sit exactly where the real
// spacing is. "Layout guides" makes them visible. The padding bands and the
// gutters are always there (just transparent), so you can hover them anytime.
function PadBands({ guides }) {
  const cls = `pointer-events-none absolute inset-x-0 ${PAD} ${guides ? guideFill : ''}`
  return (
    <>
      <div aria-hidden="true" data-board="page-layout" data-part="section_padding" className={`${cls} top-0`} />
      <div aria-hidden="true" data-board="page-layout" data-part="section_padding" className={`${cls} bottom-0`} />
    </>
  )
}

export function Section({ board, id, name, guides, className = '', back = null, children }) {
  return (
    <section data-board={board} id={id} aria-label={name} className={`relative py-16 @2xl:py-24 ${className}`}>
      {back}
      <PadBands guides={guides} />
      {guides && (
        <span data-board="page-layout" data-part="section" className="absolute left-2 top-2 z-10 rounded-[4px] bg-accent px-1.5 py-0.5 font-mono text-[11px] font-medium text-on-accent">
          section · {name}
        </span>
      )}
      <div className="relative mx-auto max-w-[1040px] px-6">
        {guides && <div aria-hidden="true" data-board="page-layout" data-part="container" className="pointer-events-none absolute inset-y-0 left-6 right-6 border-x-2 border-dashed border-accent/60" />}
        {children}
      </div>
    </section>
  )
}

// ── Little pictures ──────────────────────────────────────────────────────────
const ICONS = {
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  truck: 'M2 6h12v10H2zM14 10h5l3 3v3h-8M6 19a2 2 0 100-.01M18 19a2 2 0 100-.01',
  people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 11a3 3 0 100-6M22 21a6 6 0 00-5-6',
  phone: 'M7 2h10v20H7zM11 18h2',
}
function Icon({ name, className = 'size-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}
const Check = () => (
  <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-shop" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" />
  </svg>
)

// Five drawn stars, in the shop's own teal.
export function Stars({ className = 'size-4' }) {
  return (
    <span className="inline-flex text-shop" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 16 16" className={className} fill="currentColor"><path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.2l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" /></svg>
      ))}
    </span>
  )
}

const RECENT = [
  ['Hana Mori', '2 × Desk lamp', 'Paid'],
  ['Leo Park', 'Linen throw', 'Shipped'],
  ['Ana Cruz', '3 × Mug, Clay', 'Paid'],
]

// A drawing of the Shopco dashboard, used as the hero's product shot.
function ProductShot({ playing }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_48px_-24px_rgb(20_33_61/0.35)]">
      <div className="flex h-7 items-center gap-1.5 border-b border-line bg-surface-2 px-3">
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
      </div>
      <div className="flex">
        <div className="hidden w-20 shrink-0 space-y-2 border-r border-line p-3 @md:block">
          {[70, 90, 60, 80].map((w, i) => (
            <div key={w} className={`h-2 rounded ${i === 1 ? 'bg-shop' : 'bg-fill'}`} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="flex-1 p-4">
          <div className="grid grid-cols-3 gap-2">
            {[['Orders', '128'], ['Revenue', '$4.2k'], ['To ship', '9']].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-line p-2">
                <p className="text-[11px] text-mute">{k}</p>
                <p className="text-[16px] font-semibold text-ink">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-line p-2">
            <p className="text-[11px] text-mute">Sales this week</p>
            <div className="mt-1 flex h-16 items-end gap-1.5">
              {[40, 55, 35, 70, 60, 85, 75, 95].map((h, i) => (
                <span key={i} className={`flex-1 rounded-t-[3px] ${i === 7 ? 'bg-shop' : 'bg-shop/25'}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-line">
            {RECENT.map(([who, what, status]) => (
              <div key={who} className="flex items-center gap-2 border-b border-line px-2 py-1.5 last:border-b-0">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#c8dcd8] text-[11px] font-bold text-shop">{who[0]}</span>
                <span className="min-w-0 flex-1 truncate text-[11px] text-ink"><b className="font-semibold">{who}</b> <span className="text-mute">{what}</span></span>
                <span className={`rounded-full px-1.5 text-[11px] font-semibold ${status === 'Paid' ? 'bg-shop/10 text-shop' : 'bg-surface-3 text-ink-2'}`}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {playing && (
        <div className="absolute inset-0 grid place-items-center bg-ink/55">
          <div className="w-3/5 text-center text-white">
            <p className="text-[15px] font-semibold">Demo playing… 0:12 / 1:30</p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/30">
              <div className="h-full w-[14%] rounded-full bg-white" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Hero ─────────────────────────────────────────────────────────────────────
export function Hero({ guides, onStart }) {
  const [playing, setPlaying] = useState(false)
  return (
    <Section board="hero" id="lp-top" name="Hero" guides={guides}>
      <div className="grid items-center gap-10 @3xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div>
          <span data-part="eyebrow" className="inline-block rounded-full bg-shop/10 px-3 py-1 text-[13px] font-semibold text-shop">
            New: bulk orders
          </span>
          <h1 data-part="headline" className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink @2xl:text-[52px]">
            Run your shop from one calm screen
          </h1>
          <p data-part="subheadline" className="mt-4 max-w-[34rem] text-[17px] leading-relaxed text-ink-2 @2xl:text-[19px]">
            Shopco puts orders, stock and customers in one place, so small shops spend less time on admin and more time making things.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" data-part="primary_cta" onClick={onStart} className="h-12 rounded-lg bg-shop px-6 text-[16px] font-semibold text-white transition-colors hover:bg-shop-hover">
              Start free
            </button>
            <button
              type="button"
              data-part="secondary_cta"
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex h-12 items-center gap-2 rounded-lg border-2 border-line-strong px-5 text-[16px] font-semibold text-ink transition-colors hover:border-ink"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}</svg>
              {playing ? 'Pause the demo' : 'Watch the demo'}
            </button>
          </div>
          <p data-part="microcopy" className="mt-3 text-[13px] text-mute">Free for 14 days. No credit card needed.</p>
          <p className="mt-5 flex items-center gap-2 text-[13px] text-ink-2">
            <Stars className="size-3.5" />
            <span><b className="font-semibold text-ink">4.8/5</b> from 1,200 shop owners</span>
          </p>
        </div>
        <div data-part="hero_image">
          <ProductShot playing={playing} />
        </div>
      </div>
    </Section>
  )
}

// ── Social proof ─────────────────────────────────────────────────────────────
const LOGOS = [
  ['Mori Ceramics', 'font-semibold italic'],
  ['KANTO SUPPLY', 'font-extrabold tracking-[0.18em] text-[13px]'],
  ['lumen&co', 'font-bold lowercase tracking-tight'],
  ['Oak + Ash', 'font-medium'],
  ['Tindahan', 'font-extrabold'],
]
export function SocialProof({ guides }) {
  return (
    <Section board="social-proof" name="Social proof" guides={guides} className="border-y border-line bg-surface-2">
      <div className="flex flex-col items-center gap-6 @3xl:flex-row @3xl:justify-between">
        <div data-part="logo_cloud" className="text-center @3xl:text-left">
          <p className="text-[13px] font-semibold text-mute">Trusted by 4,000 independent shops</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[17px] text-ink-2/70 @3xl:justify-start">
            {LOGOS.map(([name, style]) => (
              <span key={name} className={style}>{name}</span>
            ))}
          </div>
        </div>
        <a data-part="rating" href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-2 rounded-md text-[15px] text-ink">
          <Stars />
          <span><b className="font-semibold">4.8/5</b> from 1,200 reviews</span>
        </a>
      </div>
      <dl className="mt-10 grid grid-cols-1 divide-y divide-line border-t border-line text-center @2xl:grid-cols-3 @2xl:divide-x @2xl:divide-y-0">
        {[['3 h', 'saved every week on admin'], ['98%', 'of orders shipped on time'], ['4,000', 'shops in 12 countries']].map(([n, label]) => (
          <div key={label} data-part="stat" className="px-4 pb-1 pt-6">
            <dt className="text-[32px] font-extrabold tracking-[-0.02em] text-ink">{n}</dt>
            <dd className="text-[14px] text-ink-2">{label}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

// ── Feature grid ─────────────────────────────────────────────────────────────
const FEATURES = [
  ['box', 'Know what to restock', 'See what is selling out before it does, and reorder in two clicks.'],
  ['bell', 'Never miss an order', 'New orders from every channel land in one list, with a ping on your phone.'],
  ['truck', 'Ship in minutes', 'Print labels for a whole day of orders at once, with tracking sent for you.'],
  ['people', 'Remember every customer', 'Notes, past orders and favorites, right where you answer their message.'],
  ['chart', 'See what earns', 'Plain charts that show which products and days actually make money.'],
  ['phone', 'Work from anywhere', 'Everything works on your phone, at the market stall or on the bus.'],
]
export function FeatureGrid({ guides }) {
  return (
    <Section board="feature-grid" id="lp-features" name="Features" guides={guides}>
      <div data-part="section_title" className="mx-auto max-w-[36rem] text-center">
        <h2 className="text-[28px] font-extrabold tracking-[-0.02em] text-balance text-ink @2xl:text-[36px]">Everything your shop needs, in one place</h2>
        <p className="mt-3 text-[17px] text-ink-2">Six tools that used to be six tabs.</p>
      </div>
      <div className="relative mt-12">
        {guides && (
          <div aria-hidden="true" data-board="page-layout" data-part="grid" className="pointer-events-none absolute -inset-y-4 inset-x-0 grid grid-cols-4 gap-6 @2xl:grid-cols-12">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={`bg-accent/[0.07] ${i >= 4 ? 'hidden @2xl:block' : ''}`} />
            ))}
          </div>
        )}
        {/* the gaps between the 3 columns: invisible, but you can hover them */}
        {[ 'calc(33.333% - 16px)', 'calc(66.667% - 8px)' ].map((left) => (
          <div key={left} aria-hidden="true" data-board="page-layout" data-part="gutter" className={`pointer-events-none absolute inset-y-0 hidden w-6 @2xl:block ${guides ? 'bg-accent/25' : ''}`} style={{ left }} />
        ))}
        <div className="relative grid gap-6 @2xl:grid-cols-3">
          {FEATURES.map(([icon, title, text]) => (
            <article key={title} data-part="feature_card" className="rounded-xl border border-line bg-surface p-6">
              <span data-part="feature_icon" className="grid size-10 place-items-center rounded-lg bg-shop/10 text-shop">
                <Icon name={icon} />
              </span>
              <div data-part="benefit">
                <h3 className="mt-4 text-[17px] font-bold text-ink">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  )
}

// ── Testimonial ──────────────────────────────────────────────────────────────
export function Testimonial({ guides }) {
  return (
    <Section board="testimonial" name="Testimonial" guides={guides} className="bg-surface-2">
      <figure className="mx-auto max-w-[44rem] text-center">
        <blockquote data-part="quote" className="text-[21px] font-semibold leading-snug tracking-[-0.01em] text-ink @2xl:text-[26px]">
          “We cut our packing time in half. Saturday used to be order admin; now it’s a market day again.”
        </blockquote>
        <figcaption className="mt-6 inline-flex items-center gap-3 text-left">
          <span data-part="author_photo" className="grid size-12 place-items-center rounded-full bg-[#c8dcd8] text-[15px] font-bold text-shop" aria-hidden="true">
            HM
          </span>
          <span data-part="attribution">
            <span className="block text-[15px] font-bold text-ink">Hana Mori</span>
            <span className="block text-[14px] text-mute">Owner, Mori Ceramics</span>
          </span>
        </figcaption>
      </figure>
    </Section>
  )
}

// ── Pricing ──────────────────────────────────────────────────────────────────
const PLANS = [
  { name: 'Starter', monthly: 0, yearly: 0, line: 'For trying it out with your first orders.', features: ['Up to 50 orders a month', 'Stock alerts', 'Email support'] },
  { name: 'Growing', monthly: 24, yearly: 19, line: 'For shops selling every day.', featured: true, features: ['Unlimited orders', 'Bulk shipping labels', 'Customer notes', 'Phone app'] },
  { name: 'Studio', monthly: 59, yearly: 47, line: 'For teams and more than one shop.', features: ['Everything in Growing', '5 team members', 'Several shops', 'Priority support'] },
]
export function Pricing({ guides }) {
  const [yearly, setYearly] = useState(false)
  const [chosen, setChosen] = useState(null)
  return (
    <Section board="pricing" id="lp-pricing" name="Pricing" guides={guides}>
      <div className="text-center">
        <h2 className="text-[28px] font-extrabold tracking-[-0.02em] text-balance text-ink @2xl:text-[36px]">Simple prices that grow with you</h2>
        <div data-part="billing_toggle" role="group" aria-label="Billing period" className="mt-6 inline-flex rounded-full border border-line-strong bg-surface p-1">
          {[['Monthly', false], ['Yearly', true]].map(([label, value]) => (
            <button
              key={label}
              type="button"
              aria-pressed={yearly === value}
              onClick={() => setYearly(value)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] font-semibold transition-colors ${yearly === value ? 'bg-ink text-surface' : 'text-ink-2 hover:text-ink'}`}
            >
              {label}
              {value && <span className={`rounded-full px-1.5 text-[11px] ${yearly ? 'bg-white/20' : 'bg-shop/10 text-shop'}`}>Save 20%</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 grid items-stretch gap-6 @3xl:grid-cols-3">
        {PLANS.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly
          return (
            <div
              key={plan.name}
              data-part={plan.featured ? 'featured_plan' : 'plan_card'}
              className={`relative flex flex-col rounded-xl bg-surface p-6 ${plan.featured ? 'border-2 border-shop shadow-[0_16px_32px_-20px_rgb(14_92_102/0.6)]' : 'border border-line'}`}
            >
              {plan.featured && <span className="absolute -top-3 left-6 rounded-full bg-shop px-2.5 py-0.5 text-[12px] font-semibold text-white">Most popular</span>}
              <h3 className="text-[17px] font-bold text-ink">{plan.name}</h3>
              <p data-part="price" className="mt-3 flex items-baseline gap-1">
                <span className="text-[40px] font-extrabold leading-none tracking-[-0.03em] text-ink">${price}</span>
                <span className="text-[15px] text-mute">/month{yearly && price > 0 ? ', billed yearly' : ''}</span>
              </p>
              <p className="mt-2 text-[14px] text-ink-2">{plan.line}</p>
              <ul data-part="feature_list" className="mt-5 grid gap-2 text-[15px] text-ink">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check />{f}</li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
              <button
                type="button"
                data-part="plan_cta"
                onClick={() => setChosen(plan.name)}
                className={`h-11 w-full rounded-lg text-[15px] font-semibold transition-colors ${plan.featured ? 'bg-shop text-white hover:bg-shop-hover' : 'border-2 border-line-strong text-ink hover:border-ink'}`}
              >
                {chosen === plan.name ? '✓ Chosen' : price === 0 ? 'Start free' : `Choose ${plan.name}`}
              </button>
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}

// ── FAQ ──────────────────────────────────────────────────────────────────────
const FAQ = [
  ['Can I cancel anytime?', 'Yes. Cancel from Settings in one click, and you keep access until the end of the month you paid for.'],
  ['Do I need a credit card to start?', 'No. The 14-day trial needs only an email. You choose a plan when it ends.'],
  ['Can I bring my products from another shop app?', 'Yes. Upload a spreadsheet or connect your old store, and we copy products and customers over.'],
  ['Does it work on my phone?', 'Yes. Every page works on a phone, and there is an app for new-order pings.'],
]
export function Faq({ guides }) {
  const base = useId()
  const [open, setOpen] = useState(0)
  return (
    <Section board="faq" id="lp-faq" name="FAQ" guides={guides} className="bg-surface-2">
      <div className="mx-auto max-w-[44rem]">
        <h2 className="text-center text-[28px] font-extrabold tracking-[-0.02em] text-balance text-ink @2xl:text-[36px]">Questions, answered</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQ.map(([q, a], i) => (
            <div key={q}>
              <h3>
                <button
                  type="button"
                  id={`${base}-q${i}`}
                  aria-expanded={open === i}
                  aria-controls={`${base}-a${i}`}
                  data-part="question"
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-[16px] font-semibold text-ink"
                >
                  {q}
                  <span className={`text-[22px] font-normal leading-none text-mute transition-transform duration-200 ${open === i ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    id={`${base}-a${i}`}
                    role="region"
                    aria-labelledby={`${base}-q${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <p data-part="answer" className="pb-4 text-[15px] leading-relaxed text-ink-2">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}

// ── Final CTA ────────────────────────────────────────────────────────────────
export function FinalCta({ guides, inputRef }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const errorId = useId()
  function submit(e) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter an email like name@shop.com.')
    setError('')
    setSent(true)
  }
  return (
    <Section board="final-cta" id="lp-start" name="Final CTA" guides={guides} className="text-white" back={<div aria-hidden="true" data-part="contrast_band" className="absolute inset-0 bg-ink" />}>
      <div className="relative text-center">
        <h2 data-part="closing_headline" className="text-balance text-[28px] font-extrabold tracking-[-0.02em] @2xl:text-[40px]">Spend Saturday at the market, not on admin</h2>
        {sent ? (
          <p role="status" className="mt-6 text-[17px] text-[#c9d1e0]">Check your inbox: we sent a link to {email}.</p>
        ) : (
          <form data-part="email_capture" noValidate onSubmit={submit} className="mx-auto mt-7 max-w-[30rem]">
            <div className="flex flex-col gap-2 @md:flex-row">
              <label htmlFor={`${errorId}-email`} className="sr-only">Email</label>
              <input
                ref={inputRef}
                id={`${errorId}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourshop.com"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className={`h-12 min-w-0 flex-1 rounded-lg border-2 bg-white px-4 text-[16px] text-ink outline-none placeholder:text-mute focus:border-shop ${error ? 'border-[#f08a7a]' : 'border-transparent'}`}
              />
              <button type="submit" className="h-12 rounded-lg bg-shop px-6 text-[16px] font-semibold text-white hover:bg-shop-hover">
                Start free
              </button>
            </div>
            {error && <p id={errorId} role="alert" className="mt-2 text-left text-[14px] text-[#ffb3a7]">{error}</p>}
            <p className="mt-3 text-[13px] text-[#c9d1e0]">14 days free. No credit card.</p>
          </form>
        )}
      </div>
    </Section>
  )
}

// ── Footer ───────────────────────────────────────────────────────────────────
const COLUMNS = [
  ['Product', ['Features', 'Pricing', 'Phone app', 'What’s new']],
  ['Company', ['About', 'Careers', 'Press']],
  ['Help', ['Guides', 'Contact', 'Status']],
]
export function SiteFooter() {
  const noop = (e) => e.preventDefault()
  return (
    <footer data-board="site-footer" className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1040px] px-6 py-12">
        <div className="grid gap-8 @2xl:grid-cols-[1.2fr_repeat(3,1fr)]">
          <p className="flex items-center gap-2 self-start text-[17px] font-bold text-ink">
            <span className="size-3.5 rotate-45 rounded-[3px] bg-ink" aria-hidden="true" />
            Shopco
          </p>
          {COLUMNS.map(([heading, links]) => (
            <nav key={heading} data-part="link_columns" aria-label={heading}>
              <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-mute">{heading}</h3>
              <ul className="mt-3 grid gap-2 text-[14px] text-ink-2">
                {links.map((l) => (
                  <li key={l}><a href="#" onClick={noop} className="hover:text-ink">{l}</a></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-5 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <p data-part="legal" className="text-[13px] text-mute">
            © 2026 Shopco<a href="#" onClick={noop} className="ml-4 hover:text-ink">Terms</a><a href="#" onClick={noop} className="ml-4 hover:text-ink">Privacy</a>
          </p>
          <div data-part="social_links" className="flex gap-4 text-ink-2">
            {[['Instagram', 'M4 4h16v16H4zM12 16a4 4 0 100-8 4 4 0 000 8zM17 7h.01'], ['YouTube', 'M2 7c0-2 1-3 3-3h14c2 0 3 1 3 3v10c0 2-1 3-3 3H5c-2 0-3-1-3-3zM10 9v6l5-3z'], ['Facebook', 'M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z']].map(([label, d]) => (
              <a key={label} href="#" onClick={noop} aria-label={label} className="hover:text-ink">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
