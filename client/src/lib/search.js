// ─────────────────────────────────────────────────────────────────────────────
// search.js — finds a part from its name OR from a plain description.
//
// Beginners often do not know the word yet, so "three lines menu" must find
// "Hamburger menu". Three things are searched, best first:
//   1. the name itself              "thumb"
//   2. plain words people use       ALIASES below
//   3. the meaning                  "the circle you grab and drag"
// ─────────────────────────────────────────────────────────────────────────────

// Plain words → the part. Add a line here when a search should have worked.
const ALIASES = {
  'navbar:hamburger': 'three lines menu 3 lines burger icon mobile menu',
  navbar: 'top bar menu bar header navigation',
  sidebar: 'side menu left menu side panel',
  'sidebar:badge': 'little number red dot count notification',
  modal: 'popup pop up window box dialog',
  'modal:overlay': 'dark background behind popup backdrop dim',
  'modal:close_button': 'x button cross',
  toast: 'small message notification popup corner snackbar alert',
  tooltip: 'hover text hint bubble question mark help',
  dropdown: 'select list choose option picker combo box',
  'dropdown:chevron': 'little arrow down',
  slider: 'range drag bar volume',
  'slider:thumb': 'circle handle knob dot drag',
  toggle: 'switch on off',
  checkbox: 'tick box check square',
  'radio-buttons': 'round options choose one circle',
  'text-input': 'text box textbox form field type',
  'text-input:placeholder': 'gray grey text inside the box example text',
  'text-input:error_message': 'red text warning wrong invalid',
  'text-input:focus_ring': 'outline around selected blue border',
  'button:radius': 'rounded corners round corner border radius',
  'button:padding': 'space inside the button',
  accordion: 'expand collapse faq open close sections',
  carousel: 'slideshow image slider banner swipe',
  'carousel:dots': 'little circles under the pictures',
  pagination: 'page numbers next previous',
  'skeleton-loader': 'gray grey boxes loading placeholder',
  'loading-animations:spinner': 'loading circle spinning wheel',
  'page-layout:gutter': 'gap space between columns',
  'page-layout:section_padding': 'space above and below',
  'page-layout:fold': 'before scrolling first screen',
  'hero:primary_cta': 'main button call to action',
  hero: 'top section big banner first section',
  'social-proof:logo_cloud': 'company logos row trusted by',
  'hover-effects:hover_lift': 'card moves up on mouse over',
  'scroll-effects:marquee': 'moving text scrolling logos ticker',
  'scroll-effects:sticky': 'stays at the top when scrolling fixed',
  'scroll-effects:scroll_reveal': 'appears fades in when scrolling',
  'motion-basics:stagger': 'one after another',
  'text-animations:typewriter': 'typing text letter by letter',
  'api-request-response:status_code': '404 200 500 error number',
  'api-request-response:auth_token': 'api key password bearer login',
  'users-table:primary_key': 'unique id number',
  'environment-variables:secret': 'api key password hidden',
  'auth-flow:authentication': 'login log in sign in',
  'domain-dns:domain': 'website name address url',
  'https-ssl:https': 'padlock lock secure',
  'deployment-pipeline:rollback': 'undo go back old version',
}

const STOP = new Set('a an the of that this in on at it its is are be what which with and or for to when you i my me thing part called name where who how does do'.split(' '))
const words = (text) => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)

// Flatten the layers' boards and parts into one list ready to search.
// `terms` is what buildTerms() makes for one layer.
export function makeIndex(layers) {
  return layers.flatMap(({ layer, terms }) =>
    Object.values(terms).map((t) => {
      const meaning = t.part ? t.part.definition : t.board.description
      return {
        ...t,
        layer,
        meaning,
        flat: words(t.term).join(' '),
        fields: [
          [words(t.term), 10],
          [words(ALIASES[t.id] ?? ''), 7],
          [t.part ? words(t.board.title) : [], 4],
          [words(meaning), 2],
        ],
      }
    }),
  )
}

// One letter wrong, missing or extra ("tumb" → "thumb").
function nearly(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
}

function wordScore(q, fields) {
  let best = 0
  for (const [list, weight] of fields) {
    for (const w of list) {
      const fit = w === q ? 1 : w.startsWith(q) ? 0.8 : nearly(q, w) ? 0.5 : 0
      if (fit * weight > best) best = fit * weight
    }
  }
  return best
}

export function search(index, text, limit = 8) {
  const all = words(text)
  const useful = all.filter((w) => !STOP.has(w))
  const asked = useful.length ? useful : all
  if (!asked.length) return []
  const flat = all.join(' ')
  const results = []
  for (const entry of index) {
    const scores = asked.map((w) => wordScore(w, entry.fields))
    const matched = scores.filter(Boolean).length
    if (matched / asked.length < 0.6) continue // most of the words must fit
    let score = (scores.reduce((a, b) => a + b, 0) / asked.length) * (matched / asked.length)
    if (entry.flat === flat) score += 12
    else if (entry.flat.startsWith(flat)) score += 5
    if (!entry.part) score += 0.5 // "slider" shows the Slider before its parts
    results.push({ entry, score })
  }
  return results.sort((a, b) => b.score - a.score || a.entry.term.length - b.entry.term.length).slice(0, limit).map((r) => r.entry)
}
