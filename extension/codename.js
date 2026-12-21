// ─────────────────────────────────────────────────────────────────────────────
// codename.js: where a part lives in the code, so an AI agent can find it.
//
// NTP_code(element) returns:
//   selector   a CSS selector that matches only this element on the page,
//              built from the most stable handles first (id, data-testid,
//              aria-label…) and meaningful class names (utility classes like
//              "px-4" or "flex" are skipped: they change too often)
//   short      a short code name for the sign, like "a.btn-primary"
//   html       the element's opening tag, like <a class="btn" href="/signup">
//   component  the React or Vue component around it, if the site has one
//              (read by bridge.js, which runs inside the page itself)
// ─────────────────────────────────────────────────────────────────────────────
;(() => {
  const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&'))
  const attr = (el, n) => (el.getAttribute && el.getAttribute(n)) || ''

  // Generated or utility-style class names say little about the element.
  const UTILITY = /^(-?(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|w|h|min|max|gap|space|text|font|leading|tracking|bg|border|rounded|shadow|flex|grid|col|row|items|justify|self|place|order|z|top|left|right|bottom|inset|opacity|overflow|cursor|transition|duration|ease|delay|animate|transform|translate|scale|rotate|ring|outline|fill|stroke|object|aspect|sr|not|block|inline|hidden|relative|absolute|fixed|sticky|static|truncate|uppercase|lowercase|capitalize|italic|underline|select|pointer|align|whitespace|break|list|decoration|divide|backdrop|blur|grow|shrink|basis|container|visible|invisible|clip|isolate|mix|line|tab|indent|first|last|odd|even|group|peer|dark|sm|md|lg|xl|2xl)(-|$)|^[a-z]{1,3}\d|^css-|^sc-|^jsx-|^_|^[a-zA-Z]+__[a-zA-Z0-9]{5,}$|^(?=[a-zA-Z0-9]*\d)(?=[a-zA-Z0-9]*[a-z])[a-zA-Z0-9]{6,}$|[:[\]/%.!@])/
  const SYMBOLS = /[:[\]/%.!@#()]/ // Tailwind variants like hover:bg-x or w-[30%]
  const meaningful = (el) =>
    [...(el.classList || [])].filter((c) => c.length <= 32 && !UTILITY.test(c) && !SYMBOLS.test(c) && /[a-z]/.test(c)).slice(0, 2)

  const unique = (sel) => {
    try { return document.querySelectorAll(sel).length === 1 } catch { return false }
  }

  // One step of a selector path: the tag plus its best handle.
  function step(el) {
    const tag = el.localName
    if (el.id && !/\d{4,}|^:|^radix-|^headlessui-/.test(el.id)) return `${tag}#${esc(el.id)}`
    for (const a of ['data-testid', 'data-test', 'data-cy', 'data-qa', 'data-part', 'data-board', 'name', 'aria-label', 'role']) {
      const v = attr(el, a)
      if (v && v.length <= 40) return `${tag}[${a}="${v.replace(/"/g, '\\"')}"]`
    }
    const cls = meaningful(el)
    if (cls.length) return `${tag}.${cls.map(esc).join('.')}`
    // A link is best known by where it goes.
    const href = attr(el, 'href')
    if (tag === 'a' && href && href !== '#' && href.length <= 60 && !href.startsWith('javascript:')) return `a[href="${href.replace(/"/g, '\\"')}"]`
    return tag
  }

  // Adds :nth-of-type when siblings share the same step.
  function withIndex(el, s) {
    const parent = el.parentElement
    if (!parent) return s
    const same = [...parent.children].filter((c) => c.localName === el.localName)
    if (same.length < 2) return s
    try {
      if ([...parent.children].filter((c) => c.matches(s)).length < 2) return s
    } catch { return s }
    return `${s}:nth-of-type(${same.indexOf(el) + 1})`
  }

  function selectorOf(el) {
    const first = step(el)
    if (unique(first)) return first
    const parts = [withIndex(el, first)]
    let node = el.parentElement
    for (let depth = 0; node && node !== document.documentElement && depth < 6; depth++, node = node.parentElement) {
      const s = step(node)
      // Plain wrappers (a div with no handle) add length, not meaning.
      if (s === node.localName && ['div', 'span'].includes(s) && depth < 5) {
        const tryIt = parts.join(' ')
        if (unique(tryIt)) return tryIt
        continue
      }
      parts.unshift(withIndex(node, s))
      const sel = parts.join(' > ').replace(/ > /g, ' ')
      if (unique(sel)) return sel
      if (node.id) break
    }
    // Last resort: a full child path, which is always unique.
    const path = []
    for (let n = el; n && n.parentElement && n !== document.body; n = n.parentElement) {
      path.unshift(`${n.localName}:nth-child(${[...n.parentElement.children].indexOf(n) + 1})`)
    }
    return `body > ${path.join(' > ')}`
  }

  function shortOf(el) {
    if (el.id && el.id.length <= 24) return `${el.localName}#${el.id}`
    const cls = meaningful(el)
    if (cls.length) return `${el.localName}.${cls[0]}`
    const href = attr(el, 'href')
    if (el.localName === 'a' && href && href !== '#' && href.length <= 28) return `a[href="${href}"]`
    const label = attr(el, 'data-testid') || attr(el, 'aria-label')
    if (label && label.length <= 20) return `${el.localName}[${attr(el, 'data-testid') ? 'data-testid' : 'aria-label'}="${label}"]`
    return `<${el.localName}>`
  }

  function htmlOf(el) {
    const keep = ['id', 'class', 'href', 'type', 'role', 'name', 'aria-label', 'data-testid', 'placeholder']
    const attrs = keep
      .map((a) => [a, attr(el, a)])
      .filter(([, v]) => v)
      .map(([a, v]) => `${a}="${v.length > 40 ? `${v.slice(0, 38)}…` : v}"`)
    const tag = `<${el.localName}${attrs.length ? ` ${attrs.join(' ')}` : ''}>`
    return tag.length > 140 ? `${tag.slice(0, 138)}…>` : tag
  }

  // Ask bridge.js (running inside the page) which component owns the element.
  // DOM attributes and events are shared with the page, so this works even
  // though the extension's own script can't see the page's JavaScript.
  function componentOf(el) {
    try {
      el.setAttribute('data-ntp-ask', '')
      document.dispatchEvent(new CustomEvent('ntp:component'))
      const answer = el.getAttribute('data-ntp-component')
      el.removeAttribute('data-ntp-ask')
      el.removeAttribute('data-ntp-component')
      return answer ? JSON.parse(answer) : null
    } catch {
      return null
    }
  }

  globalThis.NTP_code = function code(el) {
    if (!el || el.nodeType !== 1) return null
    return { selector: selectorOf(el), short: shortOf(el), html: htmlOf(el), component: componentOf(el) }
  }
})()
