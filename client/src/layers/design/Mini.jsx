// Small drawings of a product card and a hero, used for "before / after" and
// "bad / good" pictures. Every prop defaults to the good version; a "before"
// or "bad" picture turns one or two things wrong, so you can see exactly what
// one design word changes.
const BRAND = '#0e5c66'

// ── A product card ───────────────────────────────────────────────────────────
//   pad      inner space (px)               gap      space between pieces (px)
//   hierarchy 'flat' = everything one size  faded    low-contrast text
//   buttons  'one' | 'many' | 'weak'         align    'messy' = edges don't line up
//   colors   'many' = a rainbow               spacing  'random' = uneven gaps
//   group    'apart' = price far from name    depth    'flat' | 'soft'
//   fonts    'mixed' = three fonts            busy     extra badges and borders
//   radius   'mixed' = different corners      text     'wide' | 'narrow' paragraph
export const CARD_DEFAULTS = {
  pad: 18, gap: 10, hierarchy: 'clear', faded: false, buttons: 'one', align: 'left', colors: 'one',
  spacing: 'even', group: 'together', depth: 'none', fonts: 'one', busy: false, radius: 'same', text: 'short', leading: 'relaxed',
}
export const HERO_DEFAULTS = { headline: 'clear', buttons: 'one', image: 'product', proof: 'near', fold: 'above' }

// What each setting means in words, for the "What changed" list.
const px = (v) => `${v} px`
export const LABELS = {
  card: {
    pad: ['Inner padding', px], gap: ['Gap between items', px],
    hierarchy: ['Title vs text', { flat: 'same size and weight', clear: 'big bold title, gray text' }],
    faded: ['Text color', { true: 'pale gray (1.9:1)', false: 'readable gray (6:1)' }],
    buttons: ['Buttons', { one: 'one filled button', many: 'three filled buttons', weak: 'pale outline' }],
    align: ['Left edges', { left: 'all on one line', messy: 'shifted' }],
    colors: ['Colors', { one: 'neutrals + one accent', many: 'a rainbow' }],
    spacing: ['Gaps', { even: 'from one scale', random: '4, 22, 2 px…' }],
    group: ['Price', { together: 'right under the name', apart: 'alone at the bottom' }],
    depth: ['Shadow', { none: 'none', soft: 'soft and large' }],
    fonts: ['Fonts', { one: 'one family', mixed: 'three families' }],
    busy: ['Extras', { true: 'badges + thick border', false: 'none' }],
    radius: ['Corners', { same: 'one radius', mixed: '0, 14 and 3 px' }],
    text: ['Line length', { short: 'short text', wide: 'very long lines', narrow: 'about 34 characters' }],
    leading: ['Line height', { tight: '1.05 (lines touch)', relaxed: '1.5' }],
  },
  hero: {
    headline: ['Headline', { clear: 'plain, 6 words', vague: 'buzzwords', long: '16 words' }],
    buttons: ['Buttons', { one: 'one filled + one outlined', three: 'three filled' }],
    image: ['Picture', { product: 'the real product', stock: 'a stock photo' }],
    proof: ['Proof', { near: 'rating by the button', none: 'none' }],
    fold: ['Main button', { above: 'above the fold', below: 'below the fold' }],
  },
}
// The settings that differ between two pictures, as [label, from, to].
export function changes(kind, before, after) {
  const defaults = kind === 'hero' ? HERO_DEFAULTS : CARD_DEFAULTS
  const labels = LABELS[kind === 'hero' ? 'hero' : 'card']
  return Object.keys(defaults)
    .filter((k) => (before[k] ?? defaults[k]) !== (after[k] ?? defaults[k]))
    .map((k) => {
      const [label, say] = labels[k]
      const fmt = (v) => (typeof say === 'function' ? say(v) : say[String(v)])
      return [label, fmt(before[k] ?? defaults[k]), fmt(after[k] ?? defaults[k])]
    })
}

// Every style change glides, so switching before → after shows what moved.
const glide = { transition: 'all 550ms cubic-bezier(.22,1,.36,1)' }

export function MiniCard(input) {
  const { pad, gap, hierarchy, faded, buttons, align, colors, spacing, group, depth, fonts, busy, radius, text, leading } = { ...CARD_DEFAULTS, ...input }
  const g = (i) => (spacing === 'random' ? [4, 22, 2, 16][i % 4] : gap)
  const off = (i) => (align === 'messy' ? [0, 14, 6, 22][i % 4] : 0)
  const font = (kind) => (fonts === 'mixed' ? { title: 'Georgia, serif', text: 'ui-monospace, Consolas, monospace', btn: '"Comic Sans MS", cursive' }[kind] : undefined)
  const rainbow = colors === 'many'
  const titleStyle = hierarchy === 'flat' ? { fontSize: 13, fontWeight: 400 } : { fontSize: 19, fontWeight: 800 }
  const textColor = faded ? '#c3c8d0' : hierarchy === 'flat' ? '#14213d' : '#5a6478'
  const r = radius === 'mixed' ? [0, 14, 3] : [10, 8, 8]
  return (
    <div
      className="w-full border bg-white text-left"
      style={{
        ...glide,
        maxWidth: text === 'wide' ? 330 : 250,
        padding: pad, borderRadius: r[0], borderColor: busy ? '#14213d' : '#d5dae1', borderWidth: busy ? 2 : 1,
        boxShadow: depth === 'soft' ? '0 12px 24px -14px rgb(20 33 61 / 0.45)' : 'none',
        background: rainbow ? '#fff7d6' : '#fff',
      }}
    >
      <div className="h-[64px] w-full" style={{ ...glide, borderRadius: r[1], background: rainbow ? 'linear-gradient(90deg,#ff5f6d,#ffc371,#47e5bc,#7f7fd5)' : '#dfe8e6', marginLeft: off(0) }} />
      {busy && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {['NEW!', 'HOT', '-10%', '★ TOP'].map((b) => <span key={b} className="rounded-sm border border-[#14213d] px-1 text-[9px] font-bold text-[#14213d]">{b}</span>)}
        </div>
      )}
      <p style={{ ...glide, ...titleStyle, marginTop: g(0), marginLeft: off(1), color: rainbow ? '#d6336c' : '#14213d', fontFamily: font('title'), lineHeight: 1.15 }}>Desk lamp</p>
      {group === 'together' && <p style={{ ...glide, marginTop: 2, marginLeft: off(2), fontSize: 13, fontWeight: 700, color: rainbow ? '#2b8a3e' : '#14213d' }}>$48</p>}
      <p
        style={{
          ...glide,
          marginTop: g(1), marginLeft: off(3), fontSize: text === 'wide' ? 10.5 : 12, color: textColor, fontFamily: font('text'),
          lineHeight: leading === 'tight' ? 1.05 : 1.5, maxWidth: text === 'narrow' ? '34ch' : 'none',
        }}
      >
        {text === 'short' ? 'Warm light for late work.' : 'Warm, even light for late work at your desk, with a dimmer you can reach without looking and a base that never wobbles.'}
      </p>
      <div className="flex flex-wrap gap-1.5" style={{ ...glide, marginTop: g(2) + 4, marginLeft: off(0) }}>
        {buttons === 'many' ? (
          ['Buy', 'Save', 'Share'].map((b, i) => (
            <span key={b} className="rounded-md px-2.5 py-1 text-[11px] font-bold text-white" style={{ background: ['#e3412b', '#1f5fd6', '#118a4f'][i], fontFamily: font('btn') }}>{b}</span>
          ))
        ) : (
          <span
            className="rounded-md px-3 py-1.5 text-[11px] font-bold"
            style={{
              ...glide,
              borderRadius: r[2], fontFamily: font('btn'),
              ...(buttons === 'weak' ? { color: '#8a93a3', border: '1px solid #e1e5ea' } : { color: '#fff', background: rainbow ? '#7048e8' : BRAND }),
            }}
          >
            Add to cart
          </span>
        )}
      </div>
      {group === 'apart' && <p style={{ marginTop: 26, textAlign: 'right', fontSize: 13, fontWeight: 700, color: '#14213d' }}>$48</p>}
    </div>
  )
}

// ── A hero section ───────────────────────────────────────────────────────────
//   headline 'clear' | 'vague' | 'long'     buttons  'one' | 'three'
//   image    'product' | 'stock'             proof    'near' | 'none'
//   fold     'above' | 'below' (CTA pushed under the fold)
//   center   true = everything centred
export function MiniHero(input) {
  const { headline, buttons, image, proof, fold } = { ...HERO_DEFAULTS, ...input }
  const words = {
    clear: 'Run your shop from one calm screen',
    vague: 'Welcome to the future of synergy',
    long: 'The all-in-one, next-generation, AI-powered commerce operating platform for modern, forward-thinking brands everywhere',
  }[headline]
  return (
    <div className="relative h-[200px] w-full max-w-[300px] overflow-hidden rounded-lg border border-[#d5dae1] bg-white text-left">
      <div className="flex h-5 items-center gap-1 border-b border-[#e6e9ee] px-2">
        <span className="size-1.5 rotate-45 rounded-[1px] bg-[#14213d]" />
        <span className="ml-auto h-1.5 w-10 rounded bg-[#e6e9ee]" />
      </div>
      <div className="grid grid-cols-[1.15fr_1fr] gap-2.5 p-3" style={{ ...glide, paddingTop: fold === 'below' ? 72 : 14 }}>
        <div>
          <p className="font-extrabold leading-[1.1] text-[#14213d]" style={{ ...glide, fontSize: headline === 'long' ? 10 : 15 }}>{words}</p>
          <p className="mt-1.5 text-[9px] leading-snug text-[#5a6478]">For small shops: orders, stock and customers in one place.</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {buttons === 'three'
              ? ['Start', 'Demo', 'Pricing'].map((b) => <span key={b} className="rounded px-1.5 py-1 text-[8px] font-bold text-white" style={{ background: BRAND }}>{b}</span>)
              : (
                <>
                  <span className="rounded px-2 py-1 text-[8px] font-bold text-white" style={{ background: BRAND }}>Start free</span>
                  <span className="rounded border border-[#b9c1cc] px-2 py-1 text-[8px] font-bold text-[#14213d]">Demo</span>
                </>
              )}
          </div>
          {proof === 'near' && (
            <p className="mt-1.5 flex items-center gap-1 text-[8px] text-[#5a6478]">
              <span className="flex gap-px">{[0, 1, 2, 3, 4].map((i) => <svg key={i} viewBox="0 0 16 16" className="size-[7px]" fill={BRAND} aria-hidden="true"><path d="M8 1.5l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.2l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" /></svg>)}</span>
              4,000 shops
            </p>
          )}
        </div>
        {image === 'product' ? (
          <div className="rounded-md border border-[#e1e5ea] p-1.5">
            <div className="grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-3 rounded-sm bg-[#eef1f4]" />)}</div>
            <div className="mt-1.5 flex h-12 items-end gap-0.5">{[40, 60, 35, 75, 55, 90].map((h, i) => <span key={i} className="flex-1 rounded-t-[1px]" style={{ height: `${h}%`, background: i === 5 ? BRAND : '#c8dcd8' }} />)}</div>
          </div>
        ) : (
          <div className="grid place-items-center rounded-md bg-[#e9e4dc]">
            <svg viewBox="0 0 48 32" className="w-16 text-[#b5aa98]" fill="currentColor" aria-hidden="true">
              <circle cx="16" cy="10" r="5" /><circle cx="32" cy="10" r="5" /><path d="M6 30c0-7 4-11 10-11s10 4 10 11zM22 30c0-7 4-11 10-11s10 4 10 11z" />
            </svg>
          </div>
        )}
      </div>
      <div className="absolute inset-x-0 border-t border-dashed border-[#c42e7a]" style={{ top: 150 }}>
        <span className="absolute right-1 -top-2.5 bg-white px-1 font-mono text-[8px] text-[#a01f60]">fold</span>
      </div>
    </div>
  )
}
