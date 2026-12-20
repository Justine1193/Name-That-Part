// /learn/:layer — one whole layer of an app on a single interactive screen.
//   frontend → a working shop app with every UI part in it
//   api, backend, database, hosting → working panels for each topic
// Hover (or Tab to) anything and its name, meaning and a ready-to-copy
// instruction appear in the panel.
import { useMemo } from 'react'
import { Navigate, useParams } from 'react-router'
import { api } from '../api.js'
import { useApi } from '../lib/useApi.js'
import { DetailsPanel, InspectArea, InspectorProvider, buildTerms } from '../components/inspector/index.js'
import FrontendApp from '../layers/frontend/FrontendApp.jsx'
import SystemScreen from '../layers/SystemScreen.jsx'
import { ErrorBlock, LoadingBlock } from '../components/layout/States.jsx'
import { LAYERS, START_STOP } from '../layers/layers.js'
import Sep from '../components/layout/Sep.jsx'

export default function LayerPage() {
  const { layer } = useParams()
  const info = LAYERS.find((l) => l.route === layer)
  const { data, error, loading, reload } = useApi((opts) => api.layer(info?.category, opts), ['layer', info?.category])
  const stops = data ? data.boards.reduce((n, b) => n + b.parts.length, 0) : 0
  const terms = useMemo(() => (data ? buildTerms(data.boards, info?.letter) : null), [data, info?.letter])

  if (!info) return <Navigate to="/learn/frontend" replace />

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-32 pt-8 sm:px-6 xl:pb-12">
      <header className="mb-6 max-w-3xl border-b-[6px] border-accent pb-5">
        <h1 className="flex items-center gap-3 text-[40px] font-extrabold leading-none tracking-[-0.02em] text-ink">
          <span className="grid size-11 place-items-center rounded-full bg-accent text-[20px] text-on-accent" aria-hidden="true">
            {info.letter}
          </span>
          {info.title}
        </h1>
        {data && (
          <p className="mt-3 text-[15px] font-semibold text-ink">
            {data.boards.length} components
            <Sep />
            {stops} stops
            <Sep />
            <span className="font-mono font-medium">
              {info.letter}-01 to {info.letter}-{String(stops).padStart(2, '0')}
            </span>
          </p>
        )}
        <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{info.intro}</p>
      </header>

      {error && <ErrorBlock error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock label="Loading…" height="h-[60vh]" />}
      {terms && (
        <InspectorProvider key={layer} terms={terms} startId={START_STOP[info.category]}>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            <InspectArea className="min-w-0">{info.category === 'ui' ? <FrontendApp /> : <SystemScreen boards={data.boards} />}</InspectArea>
            <DetailsPanel />
          </div>
        </InspectorProvider>
      )}
    </div>
  )
}
