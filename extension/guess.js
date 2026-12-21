// ─────────────────────────────────────────────────────────────────────────────
// guess.js: looks at one element on a real website and decides its name.
//
// The app knows every name for sure, because each piece carries a label
// (data-board / data-part). Other websites have no such labels, so this file
// reads the clues a browser already has:
//
//   1. The HTML tag       <button>, <select>, <nav>, <table> …        → sure
//   2. Accessibility info  role="tab", aria-current="page" …           → sure
//   3. Class names         class="card", class="pagination" …          → guess
//   4. Shape and position  fixed to the top, tall and narrow, round …  → guess
//
// NTP_guess(element) returns { id, el, clue, sure }:
//   id    which word: "board:part" (a part), "board" (a whole component)
//         or "g:key" (a plain web word from glossary.js)
//   el    the element to outline (sometimes a parent of what you hovered)
//   clue  one sentence that says why, shown under the name
//   sure  false when the name comes from class names or shape alone
// ─────────────────────────────────────────────────────────────────────────────
;(() => {
  // ── Small helpers ──────────────────────────────────────────────────────────
  const attr = (el, name) => (el.getAttribute && el.getAttribute(name)) || ''
  const roleOf = (el) => attr(el, 'role').split(' ')[0].toLowerCase()
  const cls = (el) => (typeof el.className === 'string' ? el.className : attr(el, 'class'))
  const css = (el) => getComputedStyle(el)
  const rect = (el) => el.getBoundingClientRect()
  const tag = (el) => `<${el.localName}>`
  const words = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim()
  const accName = (el) => (attr(el, 'aria-label') || attr(el, 'title') || words(el)).toLowerCase()
  const isTrue = (v) => v && v !== 'false'

  // The parent, stepping out of shadow roots too (some sites use web components).
  const parentOf = (el) => el.parentElement || (el.parentNode && el.parentNode.host) || null
  // The nearest element, starting at el itself, that passes the test.
  function up(el, test, max = 40) {
    for (let e = el, i = 0; e && e.nodeType === 1 && i < max; e = parentOf(e), i++) if (test(e)) return e
    return null
  }

  const transparent = (c) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c)
  // A visible coloured background, different from the box behind it.
  function filled(el) {
    const bg = css(el).backgroundColor
    if (transparent(bg)) return false
    const behind = up(parentOf(el), (p) => !transparent(css(p).backgroundColor))
    return !behind || css(behind).backgroundColor !== bg
  }
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
  const isIcon = (el) => el.localName === 'svg' || el.localName === 'img' || (el.localName === 'i' && !words(el)) || /\bicon\b|\bfa-|material-icons|material-symbols/i.test(cls(el))

  // ── Places on a page (what something sits inside) ───────────────────────────
  const isDialog = (e) =>
    roleOf(e) === 'dialog' || roleOf(e) === 'alertdialog' || (e.localName === 'dialog' && e.open) || attr(e, 'aria-modal') === 'true'
  const isFixed = (e) => !!up(e, (x) => css(x).position === 'fixed', 4)
  const isToast = (e) =>
    (roleOf(e) === 'status' || roleOf(e) === 'alert' || /\b(toast|snackbar|notification)\b/i.test(cls(e))) && isFixed(e)
  const labelOrClass = (e) => `${attr(e, 'aria-label')} ${cls(e)}`
  const isPagination = (e) => /pagination|pager\b|paging/i.test(labelOrClass(e))
  const isBreadcrumb = (e) => /breadcrumb/i.test(labelOrClass(e))
  const isCarousel = (e) =>
    /carousel/i.test(attr(e, 'aria-roledescription')) || /\b(carousel|swiper|slick-slider|splide|glide|embla|flickity)\b/i.test(cls(e))
  const isSlide = (e) =>
    /slide/i.test(attr(e, 'aria-roledescription')) || /\b(swiper-slide|slick-slide|splide__slide|carousel-item|glide__slide|embla__slide)\b/i.test(cls(e))
  const isNav = (e) => e.localName === 'nav' || roleOf(e) === 'navigation'
  // The bar across the top of the page: a top <header>, or anything fixed or
  // sticky to the top that is wide and short.
  function isTopBar(e) {
    if (!(e.localName === 'header' || roleOf(e) === 'banner' || isNav(e) || e.localName === 'div')) return false
    const r = rect(e)
    if (r.width < innerWidth * 0.6 || r.height > 200 || r.height < 24) return false
    if (e.localName === 'header' || roleOf(e) === 'banner') return !up(parentOf(e), (p) => ['article', 'section', 'aside', 'dialog'].includes(p.localName))
    const pos = css(e).position
    return (pos === 'fixed' || pos === 'sticky') && r.top <= 8 && (isNav(e) || !!e.querySelector('nav, a[href]'))
  }
  // A side panel: an <aside> or a class like "sidebar" that is tall and narrow.
  function isSidebar(e) {
    const named = e.localName === 'aside' || roleOf(e) === 'complementary' || /\b(sidebar|side-nav|sidenav|side-menu|drawer)\b/i.test(cls(e))
    const navLike = isNav(e)
    if (!named && !navLike) return false
    const r = rect(e)
    const tallNarrow = r.height > 240 && r.width < 420 && r.height > r.width * 1.2
    const atEdge = r.left < 40 || r.right > innerWidth - 40
    return named ? tallNarrow : tallNarrow && atEdge
  }
  const isActive = (e) => isTrue(attr(e, 'aria-current')) || /(^|\s)(active|current|selected|is-active|is-current)(\s|$)/i.test(cls(e))

  function looksLikeButton(e) {
    const s = css(e)
    const r = rect(e)
    return filled(e) && parseFloat(s.paddingLeft) >= 8 && r.height >= 24 && r.height <= 72 && words(e).length <= 40
  }
  function isBadge(e) {
    const r = rect(e)
    const w = words(e)
    if (!w || w.length > 14 || r.height > 28 || r.width > 120 || !filled(e)) return false
    const radius = parseFloat(css(e).borderTopLeftRadius) || 0
    return radius >= 4 || radius >= r.height / 2
  }
  // A product, post or profile box: named "card", or a bordered or shadowed
  // box of reasonable size that holds a picture or heading plus text.
  function isCard(e) {
    if (/\b(card|tile)\b/i.test(cls(e))) return 'class'
    if (!['div', 'li', 'article', 'a', 'section'].includes(e.localName)) return false
    const r = rect(e)
    if (r.width < 120 || r.height < 80 || r.width > 720 || r.height > 900) return false
    const s = css(e)
    const framed = parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || filled(e)
    const rounded = parseFloat(s.borderTopLeftRadius) > 0
    return framed && rounded && !!e.querySelector('img, svg, h2, h3, h4, h5, h6') && words(e).length > 0 ? 'shape' : false
  }
  // The dark see-through layer behind a modal, covering the whole screen.
  function isBackdrop(e) {
    if (css(e).position !== 'fixed') return false
    const r = rect(e)
    const bg = css(e).backgroundColor
    return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9 && !transparent(bg) && /rgba/.test(bg)
  }

  const hit = (id, el, clue, sure = true) => ({ id, el, clue, sure })

  // ── 1. Controls: things you click, type into, or pick ───────────────────────
  function control(e, target) {
    const t = e.localName
    const role = roleOf(e)
    if (t === 'input') return input(e)
    if (t === 'textarea') return hit('text-input:field', e, 'It is a <textarea>: a box for typing several lines.')
    if (t === 'select') return hit('dropdown:trigger', e, 'It is a <select>, the browser\'s own dropdown.')
    if (t === 'summary') return hit('accordion:header', e, 'It is a <summary>: clicking it opens or closes the <details> box around it.')
    if (t === 'label') return label(e)
    if (t === 'legend') {
      const radios = e.parentElement && e.parentElement.querySelector('input[type=radio]')
      return radios ? hit('radio-buttons:group_label', e, 'It is the <legend> of a group of radio buttons.') : hit('g:label', e, 'It is a <legend>: the title of a group of fields.')
    }
    switch (role) {
      case 'slider': return hit('slider:thumb', e, 'It has role="slider", so it is the handle you drag.')
      case 'switch': return hit('toggle:track', e, 'It has role="switch".')
      case 'checkbox':
        return attr(e, 'aria-checked') === 'mixed'
          ? hit('checkbox:indeterminate', e, 'It has role="checkbox" and aria-checked="mixed".')
          : hit('checkbox:box', e, 'It has role="checkbox".')
      case 'radio': return hit('radio-buttons:radio', e, 'It has role="radio".')
      case 'tab':
        return attr(e, 'aria-selected') === 'true'
          ? hit('tabs:active_tab', e, 'It has role="tab" and aria-selected="true", so its panel is the one showing.')
          : hit('tabs:tab', e, 'It has role="tab".')
      case 'combobox': return hit('dropdown:trigger', e, 'It has role="combobox": it opens a list to pick from.')
      case 'option': case 'menuitem': case 'menuitemradio': case 'menuitemcheckbox':
        return attr(e, 'aria-selected') === 'true' || attr(e, 'aria-checked') === 'true'
          ? hit('dropdown:selected', e, `It has role="${role}" and is marked as chosen.`)
          : hit('dropdown:option', e, `It has role="${role}".`)
      case 'listbox': case 'menu': return hit('dropdown:menu', e, `It has role="${role}": the list that pops open.`)
      case 'tooltip': return hit('tooltip:bubble', e, 'It has role="tooltip".')
      case 'progressbar': case 'meter': return hit('g:progress', e, `It has role="${role}".`)
    }
    if (t === 'progress' || t === 'meter') return hit('g:progress', e, `It is a ${tag(e)}.`)
    if (t === 'button' || role === 'button') return button(e, target)
    if ((t === 'a' && e.hasAttribute('href')) || role === 'link') return link(e, target)
    return null
  }

  function input(e) {
    const type = (attr(e, 'type') || 'text').toLowerCase()
    const t = `<input type="${type}">`
    if (type === 'hidden') return null
    if (type === 'range') return hit('slider', e, `It is an ${t}: the browser's own slider.`)
    if (type === 'checkbox') {
      if (roleOf(e) === 'switch' || /switch|toggle/i.test(cls(e) + cls(e.parentElement || e))) return hit('toggle:track', e, `It is an ${t} styled as a switch.`, roleOf(e) === 'switch')
      return e.indeterminate ? hit('checkbox:indeterminate', e, `It is an ${t} that is half-ticked.`) : hit('checkbox:box', e, `It is an ${t}.`)
    }
    if (type === 'radio') return hit('radio-buttons:radio', e, `It is an ${t}.`)
    if (['button', 'submit', 'reset', 'image'].includes(type)) return hit('button', e, `It is an ${t}.`)
    const kinds = { search: ' (a search box)', email: ' (for an email address)', password: ' (the dots hide what you type)', number: ' (numbers only)', date: ' (opens a date picker)', file: ' (opens a file picker)', color: ' (opens a color picker)' }
    const hint = e.placeholder && !e.value ? ' The gray text inside is its Placeholder.' : ''
    return hit('text-input:field', e, `It is an ${t}${kinds[type] || ''}.${hint}`)
  }

  // A <label> names the control it belongs to: the one inside it, or the one
  // whose id its "for" attribute points at.
  function label(e) {
    const ctl = e.control || (attr(e, 'for') && document.getElementById(attr(e, 'for'))) || e.querySelector('input, select, textarea')
    const type = ctl ? (ctl.localName === 'input' ? (attr(ctl, 'type') || 'text').toLowerCase() : ctl.localName) : ''
    if (type === 'checkbox') {
      return roleOf(ctl) === 'switch' || /switch|toggle/i.test(cls(e) + cls(ctl))
        ? hit('toggle:label', e, 'It is the <label> of a switch. Clicking it flips the switch.', roleOf(ctl) === 'switch')
        : hit('checkbox:label', e, 'It is the <label> of a checkbox. Clicking it ticks the box.')
    }
    if (type === 'radio') return hit('radio-buttons:option_label', e, 'It is the <label> of a radio button.')
    if (type === 'range') return hit('slider:label', e, 'It is the <label> of a slider.')
    if (ctl) return hit('text-input:label', e, `It is the <label> of a ${ctl.localName === 'select' ? 'dropdown' : 'text field'}. Clicking it puts the cursor in the field.`)
    return hit('g:label', e, 'It is a <label> that is not connected to any field.')
  }

  function button(e, target) {
    const name = accName(e)
    const plain = words(e)
    const isClose = /\b(close|dismiss)\b/.test(name) || /^[×✕✖xX]$/.test(plain)
    const what = e.localName === 'button' ? 'a <button>' : 'something with role="button"'

    const dialog = up(e, isDialog)
    if (dialog) {
      if (isClose) return hit('modal:close_button', e, `It is ${what} called "${name}" inside a dialog.`)
      const d = rect(dialog)
      if (rect(e).top > d.top + d.height * 0.6) {
        const row = up(e, (x) => x.querySelectorAll('button, [role=button]').length > 1 && x !== dialog, 4)
        return hit('modal:actions', row || e, 'Buttons along the bottom of a dialog are its footer actions.', false)
      }
    }
    const toast = up(e, isToast)
    if (toast) return isClose ? hit('toast:close', e, `It is ${what} called "${name}" inside a pop-up message.`) : hit('toast:action', e, 'It is a button inside a pop-up message.')

    const carousel = up(e, isCarousel)
    if (carousel) {
      if (/prev|next|previous|forward|back|arrow/.test(name + cls(e))) return hit('carousel:arrows', e, `It is ${what} called "${name}" inside a slideshow.`)
      const r = rect(e)
      if (/slide|go to|dot|bullet|page/.test(name + cls(e)) || (r.width <= 20 && r.height <= 20)) return hit('carousel:dots', e, 'Small buttons in a slideshow that jump to one slide.', false)
    }
    if (up(e, isPagination)) return paginationPart(e)

    const top = up(e, isTopBar)
    if (top && (isTrue(attr(e, 'aria-expanded')) || e.hasAttribute('aria-expanded') || e.hasAttribute('aria-controls')) && (!plain || /menu|navigation|☰/i.test(name))) {
      return hit('navbar:hamburger', e, `It is ${what} in the top bar that opens a menu${plain ? '' : ' and has no text, only an icon'}.`)
    }
    if (up(e, isSidebar) && /collapse|expand|toggle sidebar|hide sidebar|close sidebar/.test(name)) {
      return hit('sidebar:collapse_button', e, `It is ${what} called "${name}" in the sidebar.`)
    }
    const popup = attr(e, 'aria-haspopup')
    if (isTrue(popup)) return hit('dropdown:trigger', e, `It is ${what} with aria-haspopup="${popup}": it opens a list.`)
    if (e.hasAttribute('aria-expanded') && e.hasAttribute('aria-controls')) {
      return hit('accordion:header', e, `It is ${what} with aria-expanded: it shows or hides the section it controls.`, false)
    }
    const inForm = up(e, (x) => x.localName === 'form' || roleOf(x) === 'search')
    if (top && !inForm && looksLikeButton(e)) return hit('navbar:cta', e, 'A filled button in the top bar is usually its call to action.', false)

    // Pointing at a piece inside the button names that piece.
    if (target !== e) {
      const icon = up(target, (x) => isIcon(x) || x === e)
      if (icon && icon !== e && plain) return hit('button:icon', icon, 'It is an icon inside a button that also has words.')
      if (hasOwnText(target) && plain) return hit('button:label', target, 'These are the words on the button.')
    }
    return hit('button', e, `It is ${what}.`)
  }

  function link(e, target) {
    if (up(e, isPagination)) return paginationPart(e)
    const crumbs = up(e, isBreadcrumb)
    if (crumbs) return hit('g:breadcrumb', crumbs, 'It is a link in a trail marked "breadcrumb".', /breadcrumb/i.test(attr(crumbs, 'aria-label')))
    if (isBadge(target) && target !== e) return badge(target)

    const side = up(e, isSidebar)
    if (side) {
      return isActive(e)
        ? hit('sidebar:active_item', e, 'It is a sidebar link marked as the current page.')
        : hit('sidebar:nav_item', e, 'It is a link in the sidebar.', false)
    }
    const top = up(e, isTopBar)
    const nav = up(e, isNav)
    if (top || nav) {
      let home = false
      try { const u = new URL(e.href, location.href); home = u.origin === location.origin && u.pathname === '/' } catch {}
      const first = top && top.querySelector('a[href]') === e
      const pictured = !!e.querySelector('img, svg')
      const named = /logo|brand/i.test(`${cls(e)} ${e.id} ${attr(e, 'aria-label')}`)
      if (top && named) return hit('navbar:logo', e, 'Its class name or label says it is the logo or brand.', false)
      // The current page's link (often a Home icon with a bar under it) comes
      // before the logo check: linking home with a picture is not enough.
      if (isActive(e)) {
        const label = attr(e, 'aria-label') || words(e)
        return hit('navbar:active_link', e, `It is a ${top ? 'top bar' : 'navigation'} link${label ? ` called "${label}"` : ''} marked as the page you are on (aria-current or an "active" class).`)
      }
      if (top && first && (pictured || home)) {
        return hit('navbar:logo', e, home ? 'It is the first link in the top bar, and it goes to the home page.' : 'It is the first link in the top bar, and it is a picture.', false)
      }
      if (top && looksLikeButton(e)) return hit('navbar:cta', e, 'A link styled as a filled button in the top bar is usually its call to action.', false)
      if (top || rect(nav).width > rect(nav).height) return hit('navbar:nav_links', e, `It is a link inside ${top ? 'the top bar' : 'a <nav>'}.`, !!nav)
    }
    if (target !== e && up(target, (x) => x.localName === 'img' || x.localName === 'picture' || x === e) !== e) {
      return hit('g:image', up(target, (x) => x.localName === 'img' || x.localName === 'picture'), 'It is an image that is also a link.')
    }
    const r = rect(e)
    if (r.height > 120 && e.querySelector('img, h2, h3, h4')) return hit('g:card', e, 'A whole box that works as one big link is usually a card.', false)
    if (looksLikeButton(e)) return hit('button', e, 'It is a link (<a>) styled to look like a button.', false)
    return hit('g:link', e, 'It is an <a href> link.')
  }

  function paginationPart(e) {
    const name = accName(e)
    const plain = words(e)
    if (isTrue(attr(e, 'aria-current')) || isActive(e)) return hit('pagination:current_page', e, 'It is the page number marked as the current one.')
    if (attr(e, 'rel') === 'prev' || /prev|previous|back|«|‹/.test(name)) return hit('pagination:previous', e, 'It is the "previous" link in a pager.')
    if (attr(e, 'rel') === 'next' || /next|forward|»|›/.test(name)) return hit('pagination:next', e, 'It is the "next" link in a pager.')
    if (/^\d+$/.test(plain)) return hit('pagination:page_number', e, 'It is a page number in a pager.')
    if (/^(…|\.\.\.)$/.test(plain)) return hit('pagination:ellipsis', e, 'The three dots stand for page numbers that are hidden.')
    return hit('pagination', up(e, isPagination), 'It sits inside something marked "pagination".')
  }

  function badge(e) {
    return /^\d+\+?$/.test(words(e))
      ? hit('sidebar:badge', e, 'A small filled pill with a number in it is a count badge.', false)
      : hit('g:tag', e, 'A small filled pill with a short word is a tag.', false)
  }

  // ── 2. Content: text, pictures, tables ──────────────────────────────────────
  function content(e) {
    const t = e.localName
    const role = roleOf(e)
    if (t === 'svg' || t === 'img' || t === 'picture' || (t === 'i' && isIcon(e))) {
      const r = rect(e)
      const round = parseFloat(css(e).borderTopLeftRadius) >= Math.min(r.width, r.height) * 0.4
      if (/avatar|profile|user-?pic/i.test(cls(e) + attr(e, 'alt') + attr(e, 'src')) || (t === 'img' && round && r.width <= 96 && Math.abs(r.width - r.height) < 4)) {
        return hit('g:avatar', e, 'A small round picture is usually an avatar.', false)
      }
      if (r.width <= 40 && r.height <= 40) return hit('g:icon', e, `It is a small ${t === 'svg' ? 'drawing (<svg>)' : tag(e)}.`)
      return hit('g:image', e, `It is an ${tag(e)}.`)
    }
    if (/^h[1-6]$/.test(t) || role === 'heading') {
      if (up(e, isDialog)) return hit('modal:title', e, `It is a heading (${tag(e)}) inside a dialog.`)
      const s = css(e)
      if (up(e, isSidebar) && (s.textTransform === 'uppercase' || parseFloat(s.fontSize) <= 13)) return hit('sidebar:section_heading', e, 'Small heading text in a sidebar groups the links below it.', false)
      return hit('g:heading', e, `It is a ${role === 'heading' ? 'role="heading"' : tag(e)} heading.`)
    }
    if (t === 'p' || t === 'blockquote') {
      if (up(e, isDialog)) return hit('modal:body', e, 'It is the text inside a dialog.')
      if (up(e, isToast)) return hit('toast:message', e, 'It is the text of a pop-up message.')
      return hit('g:paragraph', e, `It is a ${tag(e)}.`)
    }
    if (t === 'hr' || role === 'separator') return hit('g:divider', e, `It is ${t === 'hr' ? 'an <hr>' : 'role="separator"'}.`)
    if (t === 'th' || role === 'columnheader') return hit('g:table_header', e, `It is a ${t === 'th' ? '<th>' : 'role="columnheader"'} cell.`)
    if (t === 'td' || role === 'cell' || role === 'gridcell') return hit('g:table_cell', e, `It is a ${t === 'td' ? '<td>' : `role="${role}"`} cell.`)
    if (t === 'tr' || role === 'row') return hit('g:table_row', e, `It is a ${t === 'tr' ? '<tr>' : 'role="row"'}.`)
    if (t === 'table' || role === 'grid' || role === 'table') return hit('g:table', e, `It is a ${t === 'table' ? '<table>' : `role="${role}"`}.`)
    if (t === 'pre' || t === 'code') return hit('g:code', up(e, (x) => x.localName === 'pre', 3) || e, `It is a ${tag(e)} element.`)
    if (t === 'video' || t === 'audio') return hit('g:video', e, `It is a ${tag(e)}.`)
    if (t === 'iframe' || t === 'embed' || t === 'object') return hit('g:iframe', e, `It is an ${tag(e)}: a window into another page.`)
    if (/^(…|\.\.\.)$/.test(words(e)) && up(e, isPagination)) return hit('pagination:ellipsis', e, 'The three dots stand for page numbers that are hidden.')
    if (t === 'li') return hit('g:list_item', e, 'It is an <li> list item.')
    if (t === 'ul' || t === 'ol' || t === 'dl') return hit('g:list', e, `It is a ${tag(e)} list.`)
    if (isBadge(e)) return badge(e)
    if (/\b(skeleton|shimmer|placeholder-glow|loading-placeholder)\b/i.test(cls(e)) || (attr(e, 'aria-busy') === 'true' && !words(e))) {
      return hit('skeleton-loader:skeleton', e, 'Gray shapes marked as loading are a skeleton.', false)
    }
    if (/\b(spinner|loader|loading-spinner)\b/i.test(cls(e))) return hit('g:spinner', e, 'Its class name says it is a spinner.', false)
    if (role === 'alert' || role === 'status') return hit('g:alert', e, `It has role="${role}": a message inside the page.`)
    if (hasOwnText(e) && !['div', 'section', 'main', 'body'].includes(t)) return hit('g:text', e, `It is a ${tag(e)} holding some text.`)
    if (hasOwnText(e)) return hit('g:text', e, `It is a ${tag(e)} holding some text directly.`)
    return null
  }

  // ── 3. Places: the bigger thing you are inside ──────────────────────────────
  function region(e) {
    const t = e.localName
    const role = roleOf(e)
    if (isBackdrop(e) && !isDialog(e)) return hit('modal:overlay', e, 'A see-through layer covering the whole screen sits behind a modal.', false)
    if (isDialog(e)) return hit('modal:dialog', e, e.localName === 'dialog' ? 'It is an open <dialog>.' : 'It is marked as a dialog (role="dialog" or aria-modal).')
    if (isToast(e)) return hit('toast:toast', e, 'A message pinned to a corner of the screen is a toast.', false)
    if (isSlide(e)) return hit('carousel:slide', e, 'It is one slide of a slideshow.', false)
    if (isCarousel(e)) return hit('carousel:viewport', e, 'It is marked as a carousel.', /carousel/i.test(attr(e, 'aria-roledescription')))
    if (role === 'tabpanel') return hit('tabs:panel', e, 'It has role="tabpanel": the content of one tab.')
    if (role === 'tablist') return hit('tabs:tab_list', e, 'It has role="tablist": the row of tabs.')
    if (role === 'radiogroup' || (t === 'fieldset' && e.querySelector('input[type=radio]'))) return hit('radio-buttons', e, 'It is a group of radio buttons.')
    if (t === 'details') return hit('accordion:panel', e, 'It is inside an open <details> box.')
    if (isPagination(e)) return hit('pagination', e, 'It is marked "pagination".', /pagination/i.test(attr(e, 'aria-label')))
    if (isBreadcrumb(e)) return hit('g:breadcrumb', e, 'It is marked "breadcrumb".')
    if (isSidebar(e)) return hit('sidebar:sidebar', e, `It is ${t === 'aside' ? 'an <aside>' : 'a panel'} that is tall and narrow at the side of the page.`, false)
    if (isTopBar(e)) return hit(e.querySelector('a[href], button') ? 'navbar' : 'g:header', e, t === 'header' ? 'It is the <header> across the top of the page.' : 'It is a bar fixed to the top of the page.', t === 'header')
    if (isNav(e)) return hit('navbar', e, 'It is a <nav>: a group of main links.', false)
    if (t === 'header') return hit('g:header', e, 'It is a <header>.')
    if (t === 'footer' || role === 'contentinfo') return hit('g:footer', e, `It is ${t === 'footer' ? 'a <footer>' : 'role="contentinfo"'}.`)
    if (t === 'form' || role === 'search') return hit('g:form', e, `It is a ${t === 'form' ? '<form>' : 'role="search"'}.`)
    const card = isCard(e)
    if (card) return hit('g:card', e, card === 'class' ? 'Its class name says it is a card.' : 'A rounded, framed box with a picture or heading and text is a card.', false)
    if (t === 'section' || t === 'article' || role === 'region') {
      const r = rect(e)
      if (e.querySelector('h1') && r.height > innerHeight * 0.45 && r.top + scrollY < innerHeight) return hit('g:hero', e, 'A tall first section with the page\'s main heading is the hero.', false)
      return hit('g:section', e, `It is a ${tag(e)}.`)
    }
    if (t === 'main' || role === 'main') return hit('g:main', e, 'It is the <main> part of the page.')
    if (t === 'body' || t === 'html') return hit('g:page', e, 'It is the <body>: the whole page.')
    return null
  }

  // ── Putting it together ─────────────────────────────────────────────────────

  // ── 4. Landing pages ───────────────────────────────────────────────────────
  // Marketing pages are built from the same few sections: hero, logos,
  // features, testimonial, pricing, FAQ, a last call to action, the footer.
  // First find the band you are in and what kind it is, then give the generic
  // name a more specific one from the Design line (V- codes).
  const PRICES = /[$€£¥₱₹]\s?\d[\d,.]*\s*(\/|per\s)\s?(mo|month|yr|year|user|seat)/gi
  const ONE_PRICE = /^[^a-z]{0,3}[$€£¥₱₹]\s?\d[\d,.]*(\s*\/\s*\w+)?$/i
  const SOCIAL = /(twitter|x|facebook|instagram|linkedin|youtube|github|tiktok|discord|threads|mastodon)\.(com|gg|net)/i
  const BAND = {
    hero: ['hero section', 'the first section, with the page’s main heading'],
    pricing: ['pricing table', 'prices per month or year'],
    faq: ['FAQ section', 'a list of questions and answers'],
    testimonial: ['testimonial', 'a customer quote'],
    'social-proof': ['social proof row', 'a row of customer logos or ratings'],
    'feature-grid': ['feature grid', 'repeated boxes, each with an icon and a heading'],
    'final-cta': ['final call to action', 'an email signup near the end of the page'],
    'site-footer': ['site footer', 'the <footer> at the bottom of the page'],
  }
  const kinds = new WeakMap() // band element → { kind, t }, so each band is read once a second

  function isBand(e) {
    if (['html', 'body', 'main', 'header', 'nav', 'form', 'ul', 'ol', 'li', 'a', 'button', 'p', 'h1', 'h2', 'h3', 'span', 'table'].includes(e.localName)) return false
    const r = rect(e)
    return r.width >= Math.min(innerWidth * 0.55, 860) && r.height >= 110
  }
  // Repeated boxes that each hold a small picture and a heading.
  function featureCards(e) {
    const byParent = new Map()
    for (const h of [...e.querySelectorAll('h3, h4')].slice(0, 30)) {
      let card = h
      for (let i = 0; i < 4 && card.parentElement && card.parentElement !== e; i++) {
        const p = card.parentElement
        if (p.children.length >= 3 && card.querySelector('svg, img, i')) {
          byParent.set(p, new Set([...(byParent.get(p) || []), card]))
          break
        }
        card = p
      }
    }
    for (const cards of byParent.values()) if (cards.size >= 3) return [...cards]
    return []
  }
  function kindOf(e) {
    const cached = kinds.get(e)
    if (cached && performance.now() - cached.t < 1000) return cached.kind
    const text = (e.textContent || '').slice(0, 5000)
    const heads = [...e.querySelectorAll('h1, h2, h3')].slice(0, 12).map((h) => words(h).toLowerCase()).join(' | ')
    const r = rect(e)
    const top = r.top + scrollY
    let kind = null
    const h1 = e.querySelector('h1')
    // A hero is short and sells: a big h1, a button, little text, and none of
    // an app's furniture (tables, sidebars, tabs, multi-field forms).
    const heroLike = h1 && fontSize(h1) >= 30 && top < innerHeight * 1.2 && r.height < innerHeight * 1.8 && text.replace(/\s+/g, ' ').length < 700 &&
      !e.querySelector('table, aside, [role=tablist], [role=grid], input:not([type=email]):not([type=search]):not([type=hidden]), select, textarea') &&
      [...e.querySelectorAll('a, button')].some((b) => looksLikeButton(b) || outlined(b))
    if ((text.match(PRICES) || []).length >= 2 || (/\b(pricing|plans?)\b/.test(heads) && /[$€£₱]\s?\d/.test(text))) kind = 'pricing'
    else if (heroLike) kind = 'hero'
    else if (e.querySelectorAll('details').length >= 3 || /\bfaqs?\b|frequently asked|questions/.test(heads)) kind = 'faq'
    else if (e.querySelector('blockquote') || /\b(testimonials?|reviews?)\b/i.test(cls(e)) || /customers say|people say|loved by|testimonials/.test(heads)) kind = 'testimonial'
    else if (/trusted by|used by|loved by|backed by|teams at|companies/i.test(text.slice(0, 400)) && e.querySelectorAll('img, svg').length >= 4 && r.height < 460) kind = 'social-proof'
    else if (featureCards(e).length >= 3) kind = 'feature-grid'
    else if (e.querySelector('input[type=email]') && !e.querySelector('input[type=password]') && top > document.documentElement.scrollHeight * 0.45) kind = 'final-cta'
    kinds.set(e, { kind, t: performance.now() })
    return kind
  }
  function bandOf(start) {
    for (let e = start, i = 0; e && e.nodeType === 1 && i < 16; e = parentOf(e), i++) {
      if ((e.localName === 'footer' || roleOf(e) === 'contentinfo') && rect(e).width >= innerWidth * 0.6) return { band: e, kind: 'site-footer' }
      if (isBand(e)) {
        const kind = kindOf(e)
        if (kind) return { band: e, kind }
      }
    }
    return null
  }
  const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) // a comes before b
  function fontSize(e) { return parseFloat(css(e).fontSize) || 16 }
  // A link drawn as a button: filled, or outlined with padding (a ghost button).
  function outlined(e) {
    const st = css(e)
    return parseFloat(st.borderTopWidth) >= 1 && parseFloat(st.paddingLeft) >= 8 && rect(e).height >= 28 && rect(e).height <= 72 && words(e).length <= 40
  }
  const buttonish = (found) => /^(button|button:label|button:icon|navbar:cta)$/.test(found.id) || (found.id === 'g:link' && (looksLikeButton(found.el) || outlined(found.el)))

  // Only generic names are swapped; a checkbox stays a checkbox.
  const GENERIC = /^(g:.*|button|button:label|button:icon|accordion:header|accordion:panel|text-input:field|text-input:label|navbar|sidebar:badge)$/
  function landing(found, start) {
    if (!found || !GENERIC.test(found.id)) return null
    const where = bandOf(start)
    if (!where) return null
    const { band: B, kind } = where
    const el = found.el
    const say = (id, target, why) => ({ id, el: target, clue: `${why} It sits in what looks like the ${BAND[kind][0]} (${BAND[kind][1]}).`, sure: false })
    // The whole section's name only replaces names that describe an area,
    // never a plain link or paragraph that simply sits inside it.
    const areaName = /^(g:(section|container|main|footer|header|hero|page|card)|navbar)$/.test(found.id)
    const whole = (id, why) => (areaName ? say(id, B, why) : null)
    const pressable = buttonish(found) && (up(start, (x) => x.localName === 'button' || x.localName === 'a' || roleOf(x) === 'button', 4) || el)
    const own = words(el)

    if (kind === 'hero') {
      const h1 = B.querySelector('h1')
      const heading = up(start, (x) => x.localName === 'h1', 3)
      if (heading) return say('hero:headline', heading, 'It is the <h1>, the biggest text on the page.')
      if (pressable) return filled(pressable) ? say('hero:primary_cta', pressable, 'It is the filled button in the hero.') : say('hero:secondary_cta', pressable, 'It is the quieter button next to the main one.')
      if (/^g:(image|card|video)$/.test(found.id) && rect(el).width * rect(el).height > rect(B).width * rect(B).height * 0.08) return say('hero:hero_image', el, 'It is the big picture in the hero.')
      if (h1 && own && own.length <= 40 && before(el, h1) && !el.contains(h1)) return say('hero:eyebrow', el, 'It is the short label above the main heading.')
      if (h1 && /^g:(paragraph|text)$/.test(found.id) && before(h1, el)) {
        if (fontSize(el) <= 14) return say('hero:microcopy', el, 'It is the small reassuring text near the buttons.')
        return say('hero:subheadline', el, 'It is the text right under the main heading.')
      }
      return whole('hero', 'It is the first big section of the page.')
    }
    if (kind === 'pricing') {
      const toggle = up(start, (x) => /monthly/i.test(words(x)) && /yearly|annual/i.test(words(x)) && words(x).length < 60, 4)
      if (toggle) return say('pricing:billing_toggle', toggle, 'It switches between monthly and yearly prices.')
      const plan = up(start, (x) => x !== B && /[$€£¥₱₹]\s?\d/.test(x.textContent) && rect(x).width < rect(B).width * 0.6 && rect(x).height > 140 && !!x.querySelector('a, button'), 8)
      if (ONE_PRICE.test(own) || (own.length <= 24 && /[$€£¥₱₹]\s?\d/.test(own) && fontSize(el) >= 20)) return say('pricing:price', el, 'It is a price, shown big.')
      if (pressable && plan) return say('pricing:plan_cta', pressable, 'It is the button that starts this plan.')
      const list = up(start, (x) => x.localName === 'ul' || x.localName === 'ol', 3)
      if (list && plan) return say('pricing:feature_list', list, 'It lists what this plan includes.')
      if (plan) return /popular|recommended|best value|most chosen/i.test(plan.textContent) ? say('pricing:featured_plan', plan, 'This plan is marked as the one to pick.') : say('pricing:plan_card', plan, 'It is one plan: a name, a price, what it includes and a button.')
      return whole('pricing', 'It compares plans side by side.')
    }
    if (kind === 'faq') {
      if (/^accordion:header$/.test(found.id) || up(start, (x) => x.localName === 'summary' || x.localName === 'dt', 3) || (found.id === 'g:heading' && el.localName !== 'h2')) return say('faq:question', up(start, (x) => x.localName === 'summary' || x.localName === 'dt', 3) || el, 'It is one of the questions.')
      if (/^(accordion:panel|g:paragraph|g:text)$/.test(found.id)) return say('faq:answer', el, 'It is the answer to a question.')
      return whole('faq', 'It answers common questions.')
    }
    if (kind === 'testimonial') {
      const quote = up(start, (x) => x.localName === 'blockquote' || (x.localName === 'p' && /^[“"]/.test(words(x))), 3)
      if (quote) return say('testimonial:quote', quote, 'It is the customer’s words.')
      if (found.id === 'g:avatar' || (found.id === 'g:image' && rect(el).width <= 96)) return say('testimonial:author_photo', el, 'It is the small photo of the person quoted.')
      const cite = up(start, (x) => x.localName === 'cite' || x.localName === 'figcaption', 3)
      if (cite || (/^g:(text|paragraph)$/.test(found.id) && own.length < 60)) return say('testimonial:attribution', cite || el, 'It says who said it.')
      return whole('testimonial', 'It shows what a customer said.')
    }
    if (kind === 'social-proof') {
      if (/★|\b\d(\.\d)?\s*(\/\s*5|out of 5)|\bstars?\b|reviews/i.test(own) && own.length < 80) return say('social-proof:rating', el, 'It is a star rating.')
      if (/^[\d.,]+\s?[%+kKmMx×]?\+?$/.test(own) && fontSize(el) >= 22) return say('social-proof:stat', up(el, (x) => x.parentElement && words(x.parentElement).length < 80, 2) || el, 'It is a big number that proves a result.')
      if (/^g:(image|icon|link|list|list_item)$/.test(found.id)) return say('social-proof:logo_cloud', up(start, (x) => x.querySelectorAll('img, svg').length >= 4, 5) || el, 'It is a row of customer logos.')
      return whole('social-proof', 'It shows who already uses the product.')
    }
    if (kind === 'feature-grid') {
      const cards = featureCards(B)
      const card = cards.find((c) => c.contains(start))
      if (card) {
        const icon = up(start, (x) => x === card ? false : x.localName === 'svg' || x.localName === 'img' || x.localName === 'i', 4)
        if (icon && rect(icon).width <= 64) return say('feature-grid:feature_icon', icon, 'It is the small picture at the top of a feature.')
        if (start !== card && /^g:(heading|paragraph|text)$/.test(found.id)) return say('feature-grid:benefit', el, 'It is the text that says what you get.')
        return say('feature-grid:feature_card', card, 'It is one box that presents one feature.')
      }
      if (found.id === 'g:heading' || /^g:(paragraph|text)$/.test(found.id)) return say('feature-grid:section_title', el, 'It is the heading that opens the features.')
      return whole('feature-grid', 'It shows what the product does.')
    }
    if (kind === 'final-cta') {
      const form = up(start, (x) => x.localName === 'form', 4) || (found.id === 'text-input:field' && el)
      if (form) return say('final-cta:email_capture', up(start, (x) => x.localName === 'form', 4) || el, 'It is a one-field signup form.')
      if (found.id === 'g:heading') return say('final-cta:closing_headline', el, 'It is the last headline before the footer.')
      return whole('final-cta', 'It is one more invitation to sign up.')
    }
    if (kind === 'site-footer') {
      const link = up(start, (x) => x.localName === 'a', 3)
      if (link && (SOCIAL.test(link.href) || (!words(link) && link.querySelector('svg, img')))) {
        return say('site-footer:social_links', up(link, (x) => x !== link && x.querySelectorAll('a').length >= 2 && x.querySelectorAll('a').length <= 8, 3) || link, 'It links to the company’s social media.')
      }
      if (/©|copyright|all rights reserved/i.test(own) || /©|copyright/i.test(words(up(el, (x) => x !== el, 1) || el).slice(0, 200))) return say('site-footer:legal', el, 'It is the small print at the very bottom.')
      const column = up(start, (x) => (x.localName === 'ul' || x.localName === 'nav' || x.localName === 'div') && x.querySelectorAll('a').length >= 3 && rect(x).width < rect(B).width * 0.5, 4)
      if (column) return say('site-footer:link_columns', column, 'It is a group of footer links under one heading.')
      return whole('site-footer', 'It is the bottom of the page.')
    }
    return null
  }

  // ── The piece's own label: "Home", "Search Acme", "Desk lamp" ─────────────
  // Big areas (a card, a dialog) use their heading. Fields use their label or
  // placeholder, never what was typed (it could be a password).
  const AREAS = /^(hero|pricing|faq|testimonial|social-proof|feature-grid|final-cta|site-footer|pricing:plan_card|pricing:featured_plan|feature-grid:feature_card|social-proof:logo_cloud|site-footer:link_columns|final-cta:email_capture|navbar|pagination|radio-buttons|sidebar:sidebar|modal:dialog|modal:overlay|toast:toast|carousel:viewport|carousel:slide|tabs:panel|tabs:tab_list|tabs:indicator|dropdown:menu|accordion:panel|skeleton-loader:skeleton|g:(paragraph|page|main|section|container|table|table_row|list|code|footer|header|form|hero|card|iframe|video|divider|breadcrumb|spinner|progress|alert|text))$/
  const short = (text) => {
    const t = (text || '').replace(/\s+/g, ' ').trim()
    return t.length > 28 ? `${t.slice(0, 26).trimEnd()}…` : t
  }
  function subjectOf(el, id) {
    const aria = attr(el, 'aria-label')
    if (AREAS.test(id)) {
      if (aria) return short(aria)
      if (/^g:(paragraph|text|table|table_row|list|code|divider|spinner|progress)$/.test(id)) return ''
      const heading = el.querySelector && el.querySelector('h1, h2, h3, h4, h5, h6, [role=heading]')
      return heading ? short(words(heading)) : ''
    }
    if (/^(input|select|textarea)$/.test(el.localName)) {
      return short(aria || (el.labels && el.labels[0] && words(el.labels[0])) || attr(el, 'placeholder'))
    }
    // Words people can see come before a hover-only title.
    const seen = words(el)
    const own = aria || attr(el, 'alt') || (seen && seen.length <= 40 ? seen : '') || (!seen ? attr(el, 'title') : '')
    return short(own)
  }

  // ── Where it sits: the bigger named places around it, outermost first ────
  globalThis.NTP_trail = function trail(el, terms) {
    const names = []
    for (let e = parentOf(el); e && e.nodeType === 1; e = parentOf(e)) {
      const kind = (e.localName === 'footer' && 'site-footer') || (isBand(e) && kindOf(e))
      if (kind && terms[kind]) {
        if (names[0] !== terms[kind].term) names.unshift(terms[kind].term)
        continue
      }
      const r = region(e)
      if (!r || r.el !== e || r.id === 'g:page' || r.id === 'g:container') continue
      const name = terms[r.id] && terms[r.id].term
      if (name && names[0] !== name) names.unshift(name)
    }
    return names.slice(-3)
  }

  globalThis.NTP_guess = function guess(target, terms) {
    let found = guessRaw(target, terms)
    // On landing pages, a more specific Design name can replace a generic one.
    if (found && !found.labelled) {
      let start = target
      for (let s = target; s && s.namespaceURI === 'http://www.w3.org/2000/svg'; s = parentOf(s)) if (s.localName === 'svg') start = s
      const better = landing(found, start)
      if (better && better.el && terms[better.id]) found = better
    }
    if (found && found.el) found.subject = subjectOf(found.el, found.id)
    return found
  }

  function guessRaw(target, terms) {
    if (!target || target.nodeType !== 1) return null
    // Inside an <svg>, name the whole drawing, not one of its lines.
    let start = target
    for (let s = target; s && s.namespaceURI === 'http://www.w3.org/2000/svg'; s = parentOf(s)) if (s.localName === 'svg') start = s

    // 0. Pages built with Name That Part labels are named for sure.
    const labelled = up(start, (e) => e.hasAttribute('data-part') || e.hasAttribute('data-board'), 6)
    if (labelled) {
      const part = attr(labelled, 'data-part')
      const owner = part ? up(labelled, (e) => e.hasAttribute('data-board')) : labelled
      const id = owner && (part ? `${attr(owner, 'data-board')}:${part}` : attr(owner, 'data-board'))
      if (id && terms[id]) return { ...hit(id, labelled, `It carries a Name That Part label: ${part ? `data-part="${part}"` : `data-board="${id}"`}.`), labelled: true }
    }
    if (isBadge(start) && !up(start, (e) => e.localName === 'button', 3)) return badge(start)
    // A thin coloured bar under the current link or tab is its active indicator.
    const r0 = rect(start)
    if (r0.height <= 5 && r0.width >= 12 && r0.width >= r0.height * 4 && filled(start)) {
      const owner = up(start, (e) => isActive(e) || attr(e, 'aria-selected') === 'true', 4)
      if (owner) return hit('tabs:indicator', start, 'A thin colored bar under the current link or tab shows which one is active.', false)
    }

    // 1. A control (a button, field, tab…) at or around the pointer.
    for (let e = start, i = 0; e && e.nodeType === 1 && i < 8; e = parentOf(e), i++) {
      const found = control(e, start)
      if (found) return found
    }
    // 2. The thing itself, if it is content (text, picture, table).
    for (let e = start, i = 0; e && i < 3; e = parentOf(e), i++) {
      const found = content(e)
      if (found) return found
      if (!['span', 'strong', 'em', 'b', 'i', 'small', 'mark', 'abbr', 'time', 'sup', 'sub', 'u', 'font'].includes(e.localName)) break
    }
    // 3. The nearest bigger place it sits in.
    const place = (() => {
      for (let e = start; e && e.nodeType === 1; e = parentOf(e)) {
        const found = region(e)
        if (found) return found
      }
      return null
    })()
    // A plain box much smaller than that place is just a container.
    if (place && place.el !== start && ['div', 'span'].includes(start.localName)) {
      const a = rect(start)
      const b = rect(place.el)
      if (a.width * a.height < b.width * b.height * 0.5) {
        return hit('g:container', start, `It is a plain ${tag(start)} with no special job, inside the ${terms[place.id]?.term || "bigger box"}.`, false)
      }
    }
    return place || hit('g:container', start, `It is a plain ${tag(start)} with no special job.`, false)
  }
})()
