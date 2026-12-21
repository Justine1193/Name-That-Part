// ─────────────────────────────────────────────────────────────────────────────
// bridge.js: runs INSIDE the page (Chrome's "main world"), where the page's own
// JavaScript lives, to answer one question for codename.js: which React or Vue
// component made this element?
//
// codename.js marks the element with data-ntp-ask and fires "ntp:component".
// This file finds the framework's data on that element and writes the answer
// back as data-ntp-component (JSON). It reads only; it never changes the page.
// ─────────────────────────────────────────────────────────────────────────────
;(() => {
  if (window.__ntpBridge) return
  window.__ntpBridge = true

  const SKIP = /^(Fragment|StrictMode|Suspense|Profiler|Provider|Consumer|Context|Router|Routes|Route|Outlet|BrowserRouter|ForwardRef|Memo|Anonymous|InnerLayoutRouter|RedirectBoundary|NotFoundBoundary|ErrorBoundary|LoadingBoundary|ScrollAndFocusHandler|RenderFromTemplateContext|OuterLayoutRouter|HotReload|AppRouter|ServerRoot|Root)$|Provider$|Context$|Boundary$|^motion\.|^_/

  const nameOf = (type) => {
    if (!type || typeof type === 'string') return null
    const t = type.render || type.type || type
    return type.displayName || t.displayName || t.name || null
  }

  // React: every element made by React carries __reactFiber$… Walk up the
  // owners and keep the components with real names (dev builds keep them;
  // production builds usually shorten them to one letter, which we skip).
  function react(el) {
    const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'))
    if (!key) return null
    const names = []
    let file = null
    for (let f = el[key], n = 0; f && n < 60 && names.length < 4; f = f.return, n++) {
      const name = nameOf(f.type)
      if (name && name.length > 1 && !SKIP.test(name) && names[names.length - 1] !== name) {
        names.push(name)
        const src = f._debugSource
        if (!file && src && src.fileName) file = `${src.fileName.replace(/^.*?\/(src|app|components|pages)\//, '$1/')}:${src.lineNumber}`
      }
    }
    return names.length ? { framework: 'React', names: names.reverse(), file } : null
  }

  // Vue 3: elements carry __vueParentComponent; development builds also say
  // which file the component lives in (__file).
  function vue(el) {
    let inst = el.__vueParentComponent
    if (!inst) return null
    const names = []
    let file = null
    for (let n = 0; inst && n < 30 && names.length < 4; inst = inst.parent, n++) {
      const t = inst.type || {}
      const name = t.name || t.__name || (t.__file && t.__file.split('/').pop().replace(/\.vue$/, ''))
      if (name && !SKIP.test(name) && names[names.length - 1] !== name) {
        names.push(name)
        if (!file && t.__file) file = t.__file.replace(/^.*?\/(src|app|components|pages)\//, '$1/')
      }
    }
    return names.length ? { framework: 'Vue', names: names.reverse(), file } : null
  }

  document.addEventListener('ntp:component', () => {
    const el = document.querySelector('[data-ntp-ask]')
    if (!el) return
    let found = null
    for (let node = el, i = 0; node && i < 6 && !found; node = node.parentElement, i++) found = react(node) || vue(node)
    if (found) el.setAttribute('data-ntp-component', JSON.stringify(found))
  })
})()
