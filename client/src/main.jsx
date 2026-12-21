// main.jsx — the entry point. It loads fonts and styles, mounts <App /> into
// <div id="root"> in index.html, then fades out the logo preloader.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MotionConfig } from 'framer-motion'
import '@fontsource/overpass/400.css'
import '@fontsource/overpass/500.css'
import '@fontsource/overpass/600.css'
import '@fontsource/overpass/700.css'
import '@fontsource/overpass/800.css'
import '@fontsource/overpass-mono/500.css'
import './index.css'
import App from './App.jsx'

// The preloader in index.html stays until the fonts are in and the logo has
// played once (about 1.4 s), then fades out and is removed.
function hidePreloader() {
  const el = document.getElementById('preloader')
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const played = new Promise((resolve) => setTimeout(resolve, Math.max(0, (reduce ? 300 : 1400) - performance.now())))
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 3000))])
  Promise.all([played, fonts]).then(() => {
    el.classList.add('done')
    el.addEventListener('transitionend', () => el.remove(), { once: true })
    setTimeout(() => el.remove(), 800) // in case the transition never fires
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {/* reducedMotion="user": if the visitor's system asks for less motion,
          Framer Motion skips movement and only fades. */}
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)

hidePreloader()
