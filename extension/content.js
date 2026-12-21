// ─────────────────────────────────────────────────────────────────────────────
// content.js: the hover sign and the station board, drawn on top of any page.
//
// It runs inside the website you are visiting, after terms.js, glossary.js,
// fonts.js and guess.js. Everything it draws lives in a "shadow root": a
// sealed box the website's own CSS can't reach, so the sign looks the same
// everywhere and never changes how the site looks.
//
// What you can do while it is on:
//   point at anything   a sign names it, the board explains it
//   Tab                 names whatever the keyboard reaches
//   P                   pins the board so you can read it and copy the instruction
//   Esc                 turns it off (so does the toolbar button again)
// ─────────────────────────────────────────────────────────────────────────────
;(() => {
  if (window.__ntpToggle) return // already loaded on this page

  // ── The words: app boards (with stop codes) plus plain web words ────────────
  const terms = {}
  for (const b of globalThis.NTP_BOARDS) {
    terms[b.slug] = { id: b.slug, kind: 'component', term: b.title, definition: b.description, board: b }
    for (const p of b.parts) {
      terms[`${b.slug}:${p.key}`] = { id: `${b.slug}:${p.key}`, kind: 'part', term: p.term, definition: p.definition, agent: p.agent, code: p.code, board: b }
    }
  }
  for (const [key, g] of Object.entries(globalThis.NTP_GLOSSARY)) terms[`g:${key}`] = { id: `g:${key}`, kind: 'word', ...g }

  // ── Fonts: loaded once from fonts.js, so no outside request is needed ──────
  function loadFonts() {
    if (window.__ntpFonts) return
    window.__ntpFonts = true
    const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    const F = globalThis.NTP_FONTS
    const faces = [
      new FontFace('NTP Overpass', bytes(F['NTP Overpass 400']), { weight: '400' }),
      new FontFace('NTP Overpass', bytes(F['NTP Overpass 600']), { weight: '600' }),
      new FontFace('NTP Overpass', bytes(F['NTP Overpass 800']), { weight: '800' }),
      new FontFace('NTP Overpass Mono', bytes(F['NTP Overpass Mono 500']), { weight: '500' }),
    ]
    for (const f of faces) f.load().then(() => document.fonts.add(f)).catch(() => {})
  }

  const STYLE = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .root { --line: #e3412b; --line-ink: #b42a19; --line-soft: #fdecea;
      position: fixed; inset: 0; pointer-events: none; z-index: 2147483647;
      font-family: 'NTP Overpass', system-ui, -apple-system, 'Segoe UI', sans-serif; color: #14213d;
      -webkit-font-smoothing: antialiased; }
    .outline { position: fixed; border-radius: 5px; outline: 3px solid var(--line);
      box-shadow: 0 0 0 6px color-mix(in oklab, var(--line) 16%, transparent); display: none; }
    .outline.guess { outline-style: dashed; }
    .sign { position: fixed; display: none; flex-direction: column; align-items: flex-start; gap: 1px; white-space: nowrap;
      background: var(--line); color: #fff; border-radius: 6px; padding: 4px 6px 4px 10px;
      box-shadow: 0 4px 10px rgb(20 33 61 / 0.22); }
    .sign .name { font-size: 15px; font-weight: 800; line-height: 1.25; }
    .sign .subj { font-size: 13px; font-weight: 600; line-height: 1.25; opacity: 0.92; }
    .sign .row { display: flex; align-items: center; gap: 8px; }
    .sign .codeline { font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 500; opacity: 0.9;
      max-width: 340px; overflow: hidden; text-overflow: ellipsis; }
    .chip { font-size: 11px; line-height: 1.35; border-radius: 3px; padding: 1px 6px; font-weight: 600; }
    .chip.code { background: #fff; color: var(--line-ink); font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-weight: 500; }
    .chip.kind { border: 1px solid rgb(255 255 255 / 0.7); }
    .chip.guess { border: 1px dashed rgb(255 255 255 / 0.85); }
    .post { position: fixed; display: none; width: 3px; height: 12px; background: var(--line); }

    .panel { position: fixed; right: 16px; bottom: 16px; width: 330px; max-height: calc(100vh - 32px);
      overflow: auto; background: #fff; border: 2px solid #14213d; border-radius: 10px;
      box-shadow: 0 10px 30px rgb(20 33 61 / 0.25); pointer-events: none; font-size: 15px; line-height: 1.5; }
    .panel.left { right: auto; left: 16px; }
    .panel.pinned { pointer-events: auto; }
    .ph { display: flex; align-items: center; gap: 8px; background: #14213d; color: #fff; padding: 8px 10px 8px 12px; }
    .roundel { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%;
      background: var(--line); color: #fff; font-size: 12px; font-weight: 800; line-height: 1; padding-top: 1px; }
    .brand { font-size: 13px; font-weight: 800; letter-spacing: 0.02em; }
    .state { margin-left: auto; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #c9d1e0; }
    .state.on { color: #fff; background: var(--line); border-radius: 3px; padding: 1px 6px; }
    .x { all: unset; cursor: pointer; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 4px;
      color: #c9d1e0; font-size: 18px; line-height: 1; }
    .x:hover { background: rgb(255 255 255 / 0.12); color: #fff; }
    .x:focus-visible, .copy:focus-visible { outline: 2px solid var(--line); outline-offset: 2px; }
    .pb { padding: 12px 14px 12px; }
    .titlerow { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .pterm { margin: 0; font-size: 20px; font-weight: 800; line-height: 1.2; }
    .pcode { font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 500;
      background: var(--line-soft); color: var(--line-ink); border-radius: 3px; padding: 1px 6px; }
    .psubj { font-size: 15px; font-weight: 600; color: #3b4a66; }
    .pctx { margin: 2px 0 0; font-size: 13px; color: #5a6478; }
    .where { margin: 6px 0 0; font-size: 13px; color: #3b4a66; }
    .where b { color: #14213d; font-weight: 800; }
    .pdef { margin: 8px 0 0; }
    .clue { margin: 10px 0 0; padding: 8px 10px; background: #f7f8fa; border-radius: 6px; font-size: 13px; color: #3b4a66; }
    .clue b { color: #14213d; font-weight: 800; }
    .best { display: inline-block; margin-right: 6px; font-size: 11px; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.06em; color: #8a5a00; background: #fdf3dc; border-radius: 3px; padding: 0 5px; }
    .partlist { margin: 10px 0 0; font-size: 13px; color: #3b4a66; }
    .agent { margin-top: 12px; background: var(--line-soft); border-radius: 8px; padding: 8px 12px 10px; }
    .ah { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .ah h3 { margin: 0; font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; }
    .copy { all: unset; cursor: pointer; font-size: 13px; font-weight: 800; border: 2px solid #14213d; border-radius: 6px;
      padding: 1px 10px; background: #fff; }
    .copy:hover { background: #14213d; color: #fff; }
    .atext { margin: 6px 0 0; font-size: 13px; line-height: 1.5; white-space: pre-wrap;
      font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-weight: 500; }
    .codebox { margin: 10px 0 0; padding: 8px 10px; border: 1px solid #d5dae1; border-radius: 6px; background: #f7f8fa; }
    .codebox h3 { margin: 0 0 4px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #5a6478; }
    .coderow { display: grid; grid-template-columns: 74px 1fr; gap: 6px; margin-top: 3px; font-size: 13px; }
    .coderow b { font-weight: 600; color: #5a6478; }
    .coderow code { font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-size: 12px; color: #14213d; word-break: break-all; }
    .pf { display: flex; gap: 14px; border-top: 1px solid #d5dae1; padding: 7px 14px; font-size: 13px; color: #5a6478; }
    kbd { font-family: 'NTP Overpass Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 500; color: #14213d;
      border: 1px solid #b9c1cc; border-bottom-width: 2px; border-radius: 4px; padding: 0 5px; margin-right: 4px; }
    .hint { margin: 12px 0 0; font-size: 13px; color: #5a6478; }
    .more { margin-top: 12px; border-top: 1px solid #d5dae1; padding-top: 8px; }
    .more summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center;
      font-size: 15px; font-weight: 600; color: #3b4a66; padding: 2px 0; }
    .more summary::-webkit-details-marker { display: none; }
    .more summary::after { content: ''; width: 7px; height: 7px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor;
      transform: rotate(-45deg); margin-right: 4px; transition: transform 150ms; }
    .more[open] summary::after { transform: rotate(45deg); }
    .more summary:hover { color: #14213d; }
    [hidden] { display: none !important; }
  `

  // ── Building the overlay ────────────────────────────────────────────────────
  let host, ui, on = false, pinned = false
  let current = null // { info, el, result }
  let pointer = null // last { x, y }
  let frame = 0
  let keyboard = false

  function el(tagName, className, parent, text) {
    const node = document.createElement(tagName)
    if (className) node.className = className
    if (text) node.textContent = text
    if (parent) parent.appendChild(node)
    return node
  }

  function build() {
    host = document.createElement('name-that-part-overlay')
    const shadow = host.attachShadow({ mode: 'open' })
    // A constructed stylesheet still works on sites with strict security rules.
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(STYLE)
    shadow.adoptedStyleSheets = [sheet]

    const root = el('div', 'root', shadow)
    root.setAttribute('aria-hidden', 'false')
    const outline = el('div', 'outline', root)
    const post = el('span', 'post', root)
    const sign = el('div', 'sign', root)
    const signRow = el('div', 'row', sign)
    const signName = el('span', 'name', signRow)
    const signSubj = el('span', 'subj', signRow)
    const signCode = el('span', 'chip code', signRow)
    const signKind = el('span', 'chip kind', signRow)
    const signGuess = el('span', 'chip guess', signRow, 'guess')
    // the part's code name, so it can be found in the code: a.btn-primary
    const signCodeName = el('span', 'codeline', sign)

    const panel = el('aside', 'panel', root)
    panel.setAttribute('aria-live', 'polite')
    const head = el('div', 'ph', panel)
    const roundel = el('span', 'roundel', head, 'F')
    el('span', 'brand', head, 'Name That Part')
    const state = el('span', 'state', head, 'Hover anything')
    const close = el('button', 'x', head, '×')
    close.setAttribute('aria-label', 'Turn off Name That Part')
    close.addEventListener('click', turnOff)

    // What shows first: the name, where it belongs and what it means. The
    // prompt appears when pinned; the reasons wait behind "Why this name".
    const body = el('div', 'pb', panel)
    const titleRow = el('div', 'titlerow', body)
    const pTerm = el('h2', 'pterm', titleRow, 'Point at anything')
    const pSubj = el('span', 'psubj', titleRow)
    const pCode = el('span', 'pcode', titleRow)
    const pCtx = el('p', 'pctx', body)
    const pDef = el('p', 'pdef', body, 'Move the pointer over any part of this page. A sign names it, and this card says what it is.')
    // In the code: where an agent finds this exact element.
    const codeBox = el('div', 'codebox', body)
    el('h3', '', codeBox, 'In the code')
    const codeRow = (label) => {
      const row = el('div', 'coderow', codeBox)
      el('b', '', row, label)
      return [row, el('code', '', row)]
    }
    const [, codeSelector] = codeRow('Selector')
    const [componentRow, codeComponent] = codeRow('Component')
    const [fileRow, codeFile] = codeRow('File')
    const [, codeHtml] = codeRow('HTML')
    const agent = el('div', 'agent', body)
    const ah = el('div', 'ah', agent)
    el('h3', '', ah, 'Tell your agent')
    const copy = el('button', 'copy', ah, 'Copy')
    const aText = el('p', 'atext', agent)
    copy.addEventListener('click', () => copyText(aText.textContent, copy))
    const hint = el('p', 'hint', body)
    const more = el('details', 'more', body)
    el('summary', '', more, 'Why this name')
    const clue = el('p', 'clue', more)
    const best = el('span', 'best', clue, 'Best guess')
    const clueText = el('span', '', clue)
    const where = el('p', 'where', more)
    el('b', '', where, 'Inside: ')
    const whereText = el('span', '', where)
    const partList = el('p', 'partlist', more)

    const foot = el('div', 'pf', panel)
    const pinHint = el('span', '', foot)
    el('kbd', '', pinHint, 'P')
    const pinWord = document.createTextNode('pin')
    pinHint.appendChild(pinWord)
    const offHint = el('span', '', foot)
    el('kbd', '', offHint, 'Esc')
    offHint.appendChild(document.createTextNode('turn off'))

    agent.hidden = true
    codeBox.hidden = true
    more.hidden = true
    pCode.hidden = true
    pCtx.hidden = true
    hint.hidden = true
    ui = { signCodeName, codeBox, codeSelector, componentRow, codeComponent, fileRow, codeFile, codeHtml, root, roundel, signSubj, pSubj, where, whereText, outline, post, sign, signName, signCode, signKind, signGuess, panel, state, pTerm, pCode, pCtx, pDef, more, clue, best, clueText, partList, agent, aText, copy, hint, pinWord }
    document.documentElement.appendChild(host)
  }

  function copyText(text, button) {
    const done = () => {
      button.textContent = 'Copied'
      setTimeout(() => (button.textContent = 'Copy'), 1500)
    }
    navigator.clipboard.writeText(text).then(done, () => {
      // Older fallback for pages that block the clipboard API.
      const area = el('textarea', '', ui.panel)
      area.value = text
      area.select()
      document.execCommand('copy')
      area.remove()
      done()
    })
  }

  // ── Finding what is under the pointer ───────────────────────────────────────
  function elementAt(x, y) {
    let found = document.elementFromPoint(x, y)
    // Step into web components (open shadow roots) to reach the real piece.
    while (found && found.shadowRoot && found !== host) {
      const inner = found.shadowRoot.elementFromPoint(x, y)
      if (!inner || inner === found) break
      found = inner
    }
    return found
  }

  function name(target) {
    if (!target || target === host) return
    const result = globalThis.NTP_guess(target, terms)
    if (!result || !result.el) return clear()
    const info = terms[result.id] || terms['g:container']
    const changed = !current || current.info.id !== info.id || current.el !== result.el
    if (changed) result.code = globalThis.NTP_code?.(result.el) ?? null
    else result.code = current.result.code
    current = { info, el: result.el, result }
    if (changed) {
      fillSign(info, result)
      fillPanel(info, result)
      unroll()
    }
    place()
  }

  function clear() {
    if (pinned) return
    current = null
    ui.outline.style.display = 'none'
    ui.sign.style.display = 'none'
    ui.post.style.display = 'none'
  }

  // ── Drawing ─────────────────────────────────────────────────────────────────
  // The piece's own label, unless it just repeats the name ("Breadcrumbs" / "breadcrumb").
  function subjectFor(info, result) {
    const subject = (result.subject || '').toLowerCase()
    const term = info.term.toLowerCase()
    return subject && !term.includes(subject) && !subject.includes(term) ? `“${result.subject}”` : ''
  }

  function fillSign(info, result) {
    useLine(info)
    ui.signName.textContent = info.term
    ui.signSubj.textContent = subjectFor(info, result)
    ui.signSubj.hidden = !ui.signSubj.textContent
    ui.signCode.textContent = info.code || ''
    ui.signCode.hidden = !info.code
    ui.signKind.textContent = 'component'
    ui.signKind.hidden = info.kind !== 'component'
    ui.signGuess.hidden = result.sure
    ui.outline.classList.toggle('guess', !result.sure)
    const code = result.code
    const comp = code?.component
    // the nearest two components read best: <Hero> › <Section>
    const near = comp ? comp.names.slice(-2).map((n) => `<${n}>`).join(' › ') : ''
    ui.signCodeName.textContent = code ? (near ? `${code.short}   ${near}` : code.short) : ''
    ui.signCodeName.hidden = !code
  }

// Each layer keeps its own line colour, like the website: Frontend parts
  // are red, Design parts pink, plain web words navy.
  const LINES = {
    Frontend: ['#e3412b', '#b42a19', '#fdecea', 'F'],
    Design: ['#c42e7a', '#a01f60', '#fbe9f2', 'V'],
    word: ['#14213d', '#14213d', '#eceff3', '·'],
  }
  function useLine(info) {
    const [line, ink, soft, letter] = LINES[info.board?.layer] || LINES.word
    ui.root.style.setProperty('--line', line)
    ui.root.style.setProperty('--line-ink', ink)
    ui.root.style.setProperty('--line-soft', soft)
    ui.roundel.textContent = letter
  }

  function fillPanel(info, result) {
    useLine(info)
    ui.pTerm.textContent = info.term
    ui.pSubj.textContent = subjectFor(info, result)
    ui.pSubj.hidden = !ui.pSubj.textContent
    ui.pCode.textContent = info.code || ''
    ui.pCode.hidden = !info.code
    ui.pCtx.hidden = false
    ui.pCtx.textContent =
      info.kind === 'part' ? `Part of the ${info.board.title}`
        : info.kind === 'component' ? `A whole component with ${info.board.parts.length} parts`
          : 'An everyday web word'
    ui.pDef.textContent = info.definition

    ui.more.hidden = false
    ui.best.hidden = result.sure
    ui.clueText.textContent = result.clue
    const trail = globalThis.NTP_trail(result.el, terms)
    ui.where.hidden = !trail.length || (info.board && trail.join() === info.board.title)
    ui.whereText.textContent = trail.join(' › ')
    ui.partList.hidden = info.kind !== 'component'
    if (info.kind === 'component') ui.partList.textContent = `Its parts: ${info.board.parts.map((p) => p.term).join(', ')}.`

    const code = result.code
    const comp = code?.component
    ui.codeBox.hidden = !code
    if (code) {
      ui.codeSelector.textContent = code.selector
      ui.componentRow.hidden = !comp
      ui.codeComponent.textContent = comp ? `${comp.framework}: ${comp.names.join(' › ')}` : ''
      ui.fileRow.hidden = !comp?.file
      ui.codeFile.textContent = comp?.file || ''
      ui.codeHtml.textContent = code.html
    }
    // One block with everything an AI agent needs to find and change it.
    const lines = [
      `Part: ${info.term}${info.code ? ` (${info.code})` : ''}${result.subject ? ` "${result.subject}"` : ''}`,
      code && `Selector: ${code.selector}`,
      comp && `Component: ${comp.names.join(' > ')}${comp.file ? ` (${comp.file})` : ''}`,
      code && `HTML: ${code.html}`,
      `Change: ${info.agent || 'describe what to change here'}`,
    ].filter(Boolean)
    ui.aText.textContent = lines.join('\n')
    showPinned()
  }

  // Pinned: the prompt and Copy. Not pinned: one line that says how to get them.
  function showPinned() {
    ui.agent.hidden = !pinned || !current
    ui.hint.hidden = pinned || !current
    ui.hint.textContent = 'Press P to pin this card and copy everything your agent needs.'
  }

  // The sign unrolls from its post, like in the app (skipped for reduced motion).
  function unroll() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ui.post.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 120, easing: 'cubic-bezier(.22,1,.36,1)' })
    ui.sign.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 240, delay: 100, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })
  }

  // Put the outline around the part and the sign on a post above it (below
  // when there is no room, inside when the part fills the whole screen).
  function place() {
    if (!current || !current.el.isConnected) return clear()
    const r = current.el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || (!r.width && !r.height)) {
      ui.outline.style.display = ui.sign.style.display = ui.post.style.display = 'none'
      return
    }
    const v = { left: Math.max(r.left, 3), top: Math.max(r.top, 3), right: Math.min(r.right, innerWidth - 3), bottom: Math.min(r.bottom, innerHeight - 3) }
    Object.assign(ui.outline.style, { display: 'block', left: `${v.left - 3}px`, top: `${v.top - 3}px`, width: `${v.right - v.left + 6}px`, height: `${v.bottom - v.top + 6}px` })

    ui.sign.style.display = 'flex'
    const w = ui.sign.offsetWidth
    const h = ui.sign.offsetHeight
    const POST = 12
    let top, postTop
    if (r.top - 3 - POST - h >= 4) {
      top = r.top - 3 - POST - h
      postTop = top + h
    } else if (r.bottom + 3 + POST + h <= innerHeight - 4) {
      postTop = r.bottom + 3
      top = postTop + POST
    } else {
      top = v.top + 6
      postTop = null
    }
    const alignRight = r.left - 3 + w > innerWidth - 8
    let left = alignRight ? Math.min(r.right + 3, innerWidth - 8) - w : r.left - 3
    left = Math.max(4, left)
    ui.sign.style.left = `${left}px`
    ui.sign.style.top = `${top}px`
    if (postTop === null) ui.post.style.display = 'none'
    else Object.assign(ui.post.style, { display: 'block', left: `${alignRight ? left + w - 15 : left + 12}px`, top: `${postTop}px`, transformOrigin: postTop < top ? 'top' : 'bottom' })
  }

  function setPinned(value) {
    pinned = value && !!current
    ui.panel.classList.toggle('pinned', pinned)
    ui.state.textContent = pinned ? 'Pinned' : 'Hover anything'
    ui.state.classList.toggle('on', pinned)
    ui.pinWord.textContent = pinned ? 'unpin' : 'pin'
    if (current) showPinned()
  }

  // ── Events ──────────────────────────────────────────────────────────────────
  function tick() {
    frame = 0
    if (!pinned && pointer) name(elementAt(pointer.x, pointer.y))
    else place()
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(tick) }

  function onMove(e) {
    keyboard = false
    pointer = { x: e.clientX, y: e.clientY }
    // The board slides to the other corner when the pointer comes near it.
    if (!pinned) {
      const p = ui.panel.getBoundingClientRect()
      if (e.clientX > p.left - 30 && e.clientX < p.right + 30 && e.clientY > p.top - 30 && e.clientY < p.bottom + 30) ui.panel.classList.toggle('left')
    }
    schedule()
  }
  function onLeave(e) { if (!e.relatedTarget) { pointer = null; clear() } }

  const typing = (t) => t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.localName))
  function onKey(e) {
    const target = e.composedPath()[0]
    if (e.key === 'Tab') keyboard = true
    if (e.key === 'Escape') return turnOff()
    if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(target)) {
      setPinned(!pinned)
      if (!pinned) schedule()
    }
  }
  function onFocus(e) {
    if (!keyboard || pinned) return
    const target = e.composedPath()[0]
    if (target && target !== host) name(target)
  }

  // ── On and off ──────────────────────────────────────────────────────────────
  function turnOn() {
    loadFonts()
    build()
    on = true
    addEventListener('pointermove', onMove, { capture: true, passive: true })
    document.addEventListener('pointerout', onLeave, { capture: true, passive: true })
    addEventListener('scroll', schedule, { capture: true, passive: true })
    addEventListener('resize', schedule, { passive: true })
    addEventListener('keydown', onKey, true)
    addEventListener('focusin', onFocus, true)
  }
  function turnOff() {
    on = false
    pinned = false
    current = null
    removeEventListener('pointermove', onMove, { capture: true })
    document.removeEventListener('pointerout', onLeave, { capture: true })
    removeEventListener('scroll', schedule, { capture: true })
    removeEventListener('resize', schedule)
    removeEventListener('keydown', onKey, true)
    removeEventListener('focusin', onFocus, true)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    host?.remove()
    // Tell the toolbar button, so its "ON" badge goes away too.
    try { chrome.runtime.sendMessage({ type: 'ntp-state', on: false }) } catch {}
  }

  // The toolbar button calls this to switch it; it answers the new state.
  window.__ntpToggle = () => {
    if (on) turnOff()
    else turnOn()
    return on
  }
  turnOn()
})()
