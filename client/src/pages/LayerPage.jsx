// /learn/:layer — one whole layer of an app on a single interactive screen.
//   design   → Shopco's landing page and the motion view (DesignScreen)
//   frontend → a working shop app with every UI part in it
//   api, backend, database, hosting → working panels for each topic
// Hover (or Tab to) anything and its name, meaning and a ready-to-copy
// instruction appear in the panel.
import { Suspense, lazy, useMemo } from 'react'
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { useApi } from '../lib/useApi.js'
import { DetailsPanel, InspectArea, InspectorProvider, buildTerms, useInspector } from '../components/inspector/index.js'
import { ErrorBlock, LoadingBlock } from '../components/layout/States.jsx'
import { LAYERS, LAYER_GROUPS, START_STOP } from '../layers/layers.js'
import { useProgress } from '../lib/progress.js'
import { useTitle } from '../lib/hooks.js'

// Each live screen is its own download, fetched when its layer is opened.
const FrontendApp = lazy(() => import('../layers/frontend/FrontendApp.jsx'))
const SystemScreen = lazy(() => import('../layers/SystemScreen.jsx'))
const DesignScreen = lazy(() => import('../layers/design/DesignScreen.jsx'))
const DesignGuide = lazy(() => import('../layers/design/DesignGuide.jsx'))

// The layer's name and its line. The line fills up as you find names: the
// stop on it shows how far along you are.
function LayerHeader({ info, terms }) {
  const { found } = useProgress()
  const ins = useInspector()
  const total = terms ? Object.values(terms).filter((t) => t.part).length : 0
  const count = terms ? (found[info.category] ?? []).filter((id) => terms[id]).length : 0
  const share = total ? (count / total) * 100 : 0
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="max-w-3xl">
          <h1 className="flex items-center gap-3 text-[40px] font-extrabold leading-none tracking-[-0.02em] text-ink">
            <span className="grid size-11 place-items-center rounded-full bg-accent text-[20px] text-on-accent" aria-hidden="true">
              {info.letter}
            </span>
            {info.title}
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{info.intro}</p>
        </div>
        {ins && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-[15px] font-semibold text-ink">
              {count === total ? `All ${total} names found` : `${count} of ${total} names found`}
            </p>
            <button
              type="button"
              onClick={ins.game ? ins.stopGame : ins.startGame}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-[15px] font-extrabold transition-colors ${ins.game ? 'text-ink hover:bg-surface' : 'bg-ink text-surface hover:bg-ink-2'}`}
            >
              {ins.game ? 'Stop playing' : 'Play “Find it”'}
            </button>
          </div>
        )}
      </div>
      <div className="relative mt-5 h-1.5 rounded-full bg-line-strong/60" aria-hidden="true">
        <span className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${share}%` }} />
        <span className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-accent bg-surface transition-[left] duration-500 ease-out" style={{ left: `clamp(8px, ${share}%, calc(100% - 8px))` }} />
      </div>
    </header>
  )
}

export default function LayerPage() {
  const { layer } = useParams()
  const [params] = useSearchParams()
  const { key } = useLocation() // changes on every visit, even to the same address
  const info = LAYERS.find((l) => l.route === layer)
  const { data, error, loading, reload } = useApi((opts) => api.layer(info?.category, opts), ['layer', info?.category])
  const terms = useMemo(() => (data ? buildTerms(data.boards, info?.letter) : null), [data, info?.letter])

  useTitle(info?.title)

  if (!info) return <Navigate to="/learn/frontend" replace />

  const Screen = { ui: FrontendApp, design: DesignScreen }[info.category] ?? SystemScreen
  const at = params.get('at')?.replace('.', ':')
  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-32 pt-8 sm:px-6 xl:pb-12">
      {!terms && <LayerHeader info={info} />}
      {error && <ErrorBlock error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock label="Loading…" height="h-[60vh]" />}
      {terms && (
        <InspectorProvider key={layer} terms={terms} layer={info} startId={START_STOP[info.category]} at={at} atKey={key} play={params.has('play')}>
          <LayerHeader info={info} terms={terms} />
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            <InspectArea className="min-w-0">
              <Suspense fallback={<LoadingBlock label="Loading…" height="h-[60vh]" />}>
                <Screen boards={data.boards} groups={LAYER_GROUPS[info.category]} />
              </Suspense>
            </InspectArea>
            <DetailsPanel />
          </div>
        </InspectorProvider>
      )}
      {terms && info.category === 'design' && (
        <Suspense fallback={null}>
          <DesignGuide />
        </Suspense>
      )}
    </div>
  )
}
