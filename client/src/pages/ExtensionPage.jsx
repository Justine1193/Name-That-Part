// /extension — download the browser extension and install it.
// The zip is made by extension/scripts/build.js (npm run ext:build, and on
// every Vercel deploy) into client/public/downloads/.
import { useEffect } from 'react'
import CopyButton from '../components/board/CopyButton.jsx'
import Sep from '../components/layout/Sep.jsx'
import { LAYERS, applyLineColors } from '../layers/layers.js'
import manifest from '../../../extension/manifest.json'

const ZIP = '/downloads/name-that-part-extension.zip'

// What the extension draws, drawn again here as a picture of it working.
function Sign({ name, quote, code, kind, guess }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] bg-accent py-1 pl-2.5 pr-1.5 text-on-accent shadow-[0_4px_10px_rgb(20_33_61/0.22)]">
      <span className="text-[15px] font-extrabold leading-tight">{name}</span>
      {quote && <span className="text-[13px] font-semibold opacity-90">“{quote}”</span>}
      {code && <span className="rounded-[3px] bg-white px-1.5 py-px font-mono text-[11px] font-medium text-[#b8301e]">{code}</span>}
      {kind && <span className="rounded-[3px] border border-white/70 px-1.5 py-px text-[11px] font-semibold">component</span>}
      {guess && <span className="rounded-[3px] border border-dashed border-white/85 px-1.5 py-px text-[11px] font-semibold">guess</span>}
    </span>
  )
}

function Preview() {
  return (
    <figure className="min-w-0">
      <div aria-hidden="true" className="overflow-hidden rounded-xl border-2 border-ink bg-surface shadow-[0_10px_30px_rgb(20_33_61/0.12)]">
        <div className="flex items-center gap-1.5 border-b-2 border-ink bg-surface-3 px-3 py-2">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="ml-3 truncate rounded-full bg-surface px-3 py-0.5 font-mono text-[11px] text-mute">any-website.com</span>
          <span className="ml-auto grid size-6 place-items-center rounded-[5px] bg-ink">
            <svg viewBox="0 0 40 24" className="w-4"><rect y="9" width="40" height="6" rx="3" fill="#e3412b" /><circle cx="26" cy="12" r="7" fill="#fff" /></svg>
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
          <span className="size-7 rounded-full bg-[#1f5fd6]" />
          <div className="flex gap-6 text-[14px] text-ink-2">
            <span className="relative font-semibold text-ink">
              Home
              <span className="pointer-events-none absolute -inset-x-2.5 -inset-y-1.5 rounded-[5px] outline-[3px] outline-accent shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-accent)_16%,transparent)] [outline-style:solid]" />
            </span>
            <span>Shop</span>
            <span>Help</span>
          </div>
          <span className="rounded-full bg-[#1f5fd6] px-3 py-1 text-[13px] font-semibold text-white">Sign up</span>
        </div>
        <div className="relative h-[210px] px-4 pt-14">
          <div className="absolute left-1/2 top-2 -translate-x-[62%]">
            <span className="ml-3 block h-3 w-[3px] bg-accent" />
            <Sign name="Active link" quote="Home" code="F-61" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-lg border border-line p-2.5">
                <div className="h-12 rounded bg-fill" />
                <div className="mt-2 h-2 w-3/4 rounded bg-fill" />
                <div className="mt-1.5 h-2 w-1/2 rounded bg-fill" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-[13px] text-mute">Pointing at a link in a website's top bar. The red sign and outline are drawn by the extension.</figcaption>
    </figure>
  )
}

const STEPS = [
  {
    title: 'Download and unzip it',
    body: <>Right-click the downloaded file and choose <b>Extract All</b> (on a Mac, double-click it). You get a folder called <code className="font-mono text-[14px]">name-that-part-extension</code>. Keep it: the browser loads the extension from that folder.</>,
  },
  {
    title: 'Open the extensions page',
    body: (
      <>
        Paste this into the address bar. Browsers don't let websites link to it, so copy it:
        <span className="mt-2 flex flex-wrap gap-2">
          {[['Chrome', 'chrome://extensions'], ['Edge', 'edge://extensions']].map(([browser, url]) => (
            <span key={url} className="inline-flex items-center gap-2 rounded-lg bg-surface-2 py-1 pl-3 pr-1">
              <span className="text-[13px] font-semibold text-mute">{browser}</span>
              <code className="font-mono text-[14px] text-ink">{url}</code>
              <CopyButton text={url} className="border-2 border-ink bg-surface text-ink hover:bg-ink hover:text-surface" />
            </span>
          ))}
        </span>
      </>
    ),
  },
  { title: 'Turn on Developer mode', body: <>The switch is in the top-right corner of that page (in Edge, on the left).</> },
  { title: 'Click Load unpacked', body: <>Choose the <code className="font-mono text-[14px]">name-that-part-extension</code> folder from step 1.</> },
  { title: 'Pin it to the toolbar', body: <>Click the puzzle-piece icon next to the address bar, then the pin next to <b>Name That Part</b>.</> },
]

const KEYS = [
  ['Its toolbar button', 'Turns it on for this tab (a red ON shows). Shortcut: Alt+Shift+N.'],
  ['Point', 'A sign names the part. The board in the corner explains it and says why.'],
  ['Tab', 'Names whatever the keyboard reaches.'],
  ['P', 'Pins the board, so you can copy its “Tell your agent” instruction.'],
  ['Esc', 'Turns it off. Opening another page does too.'],
]

function Section({ title, children }) {
  return (
    <section className="mt-12">
      <h2 className="text-[24px] font-extrabold tracking-[-0.01em] text-ink">{title}</h2>
      {children}
    </section>
  )
}

export default function ExtensionPage() {
  // The extension's signs are red, so this page wears the Frontend line.
  useEffect(() => applyLineColors(LAYERS.find((l) => l.route === 'frontend')), [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="grid items-center gap-8 border-b-[6px] border-accent pb-8 md:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <div>
          <p className="font-mono text-[13px] font-medium text-ink-2">Browser extension · v{manifest.version}</p>
          <h1 className="mt-2 text-[40px] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">Name the parts of any website</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-2">
            Point at a button, a menu or a pricing table on any site, and a sign tells you its name, with the same stop codes as this app. Free, for Chrome and Edge on a computer.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href={ZIP}
              download
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[16px] font-extrabold text-surface transition-colors hover:bg-accent hover:text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" />
              </svg>
              Download the extension
            </a>
            <span className="text-[13px] text-mute">.zip file<Sep />about 190 KB<Sep />no account</span>
          </div>
        </div>
        <Preview />
      </header>

      <Section title="Install it in 5 steps">
        <ol className="mt-5 grid gap-5">
          {STEPS.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[36px_minmax(0,1fr)] gap-4">
              <span className="grid size-9 place-items-center rounded-full border-[3px] border-accent bg-surface text-[15px] font-extrabold text-ink" aria-hidden="true">
                {i + 1}
              </span>
              <div className="pt-1">
                <h3 className="text-[16px] font-extrabold text-ink">{step.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <div className="grid gap-x-12 md:grid-cols-2">
        <Section title="Use it">
          <dl className="mt-5 grid gap-3">
            {KEYS.map(([key, what]) => (
              <div key={key} className="grid grid-cols-[150px_minmax(0,1fr)] gap-3 text-[15px]">
                <dt className="font-extrabold text-ink">{key}</dt>
                <dd className="text-ink-2">{what}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Read the sign">
          <ul className="mt-5 grid gap-4 text-[15px] text-ink-2">
            <li className="grid gap-1.5">
              <span><Sign name="Input field" quote="Email" code="F-16" /></span>
              <span><b className="text-ink">F-16</b> is a stop in this app. <b className="text-ink">“Email”</b> is that piece's own label on the site.</span>
            </li>
            <li className="grid gap-1.5">
              <span><Sign name="Navbar" kind /></span>
              <span>The whole component, not one part of it.</span>
            </li>
            <li className="grid gap-1.5">
              <span><Sign name="Card" quote="Desk lamp" guess /></span>
              <span>A best guess from class names or shape (the outline is dashed). No code means an everyday web word this app doesn't teach yet.</span>
            </li>
          </ul>
        </Section>
      </div>

      <Section title="Questions">
        <div className="mt-3 max-w-3xl divide-y divide-line border-y border-line">
          {[
            ['Why do I need Developer mode?', 'The extension isn’t in the Chrome Web Store yet. Loading it from a folder is the normal way to install an extension straight from a file.'],
            ['What can it see?', 'Only the tab you switch it on in, and only while it’s on. It sends nothing anywhere and works without the internet.'],
            ['Where won’t it run?', 'Phones and tablets, the browser’s own pages like the new-tab page, and the Chrome Web Store.'],
            ['How do I update it?', 'Download it again, replace the folder, then click the reload arrow on its card in the extensions page.'],
          ].map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-[16px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-2 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
              </summary>
              <p className="pb-4 text-[15px] leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </Section>
    </div>
  )
}
