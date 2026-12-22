// DesignScreen — the Design line's live screen, in two views:
//   The page     Shopco's landing page (sections, layout, the fold)
//   The motion   live animations and effects (easing, hover, scroll…)
// Both sit inside the same hover area, so the station board names parts of
// either view.
import { useState } from 'react'
import LandingPage from './LandingPage.jsx'
import MotionScreen, { MOTION_BOARDS } from '../motion/MotionScreen.jsx'
import { useGoTo } from '../../components/inspector/index.js'

const VIEWS = [
  { id: 'page', label: 'The page', intro: 'Sections and layout of a landing page: hero, pricing, spacing, the fold.', icon: 'M2 2.5h12v11H2zM2 6h12M5 9h6M5 11h4' },
  { id: 'motion', label: 'The motion', intro: 'How things move: easing, hover and click effects, text, scroll and loading.', icon: 'M2 11c2.5 0 3-6 6-6s3.5 6 6 6M2 13.5h12' },
]

export default function DesignScreen() {
  const [view, setView] = useState('page')
  useGoTo((board) => setView(MOTION_BOARDS.includes(board) ? 'motion' : 'page'))
  return (
    <div>
      <div role="tablist" aria-label="Design views" className="mb-5 grid overflow-hidden rounded-xl border-2 border-ink sm:grid-cols-2">
        {VIEWS.map((v, i) => {
          const on = v.id === view
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              id={`tab-${v.id}`}
              aria-selected={on}
              aria-controls={`panel-${v.id}`}
              onClick={() => setView(v.id)}
              className={`flex items-start gap-3 px-5 py-4 text-left transition-colors ${i > 0 ? 'border-t-2 border-ink sm:border-l-2 sm:border-t-0' : ''} ${on ? 'bg-ink text-surface' : 'bg-surface text-ink hover:bg-surface-2'}`}
            >
              <svg viewBox="0 0 16 16" className={`mt-1 size-5 shrink-0 ${on ? 'text-surface' : 'text-ink-2'}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={v.icon} />
              </svg>
              <span>
                <span className="block text-[24px] font-extrabold leading-none">{v.label}</span>
                <span className={`mt-1.5 block text-[15px] leading-snug ${on ? 'text-[#c9d1e0]' : 'text-ink-2'}`}>{v.intro}</span>
              </span>
            </button>
          )
        })}
      </div>
      <div id={`panel-${view}`} role="tabpanel" aria-labelledby={`tab-${view}`}>
        {view === 'page' ? <LandingPage /> : <MotionScreen />}
      </div>
    </div>
  )
}
