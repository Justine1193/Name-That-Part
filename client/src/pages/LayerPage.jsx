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
import { LAYERS } from '../layers/layers.js'

export default function LayerPage() {
  const { layer } = useParams()
  const info = LAYERS.find((l) => l.route === layer)
  const { data, error, loading, reload } = useApi((opts) => api.layer(info?.category, opts), ['layer', info?.category])
  const terms = useMemo(() => (data ? buildTerms(data.boards) : null), [data])

  if (!info) return <Navigate to="/learn/frontend" replace />

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-32 pt-6 sm:px-6 xl:pb-12">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-paper sm:text-3xl">{info.title}</h1>
        <p className="mt-1 max-w-3xl text-[14.5px] text-soft">{info.intro}</p>
      </header>

      {error && <ErrorBlock error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock label="Loading…" height="h-[60vh]" />}
      {terms && (
        <InspectorProvider key={layer} terms={terms}>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <InspectArea className="min-w-0">{info.category === 'ui' ? <FrontendApp /> : <SystemScreen boards={data.boards} />}</InspectArea>
            <DetailsPanel />
          </div>
        </InspectorProvider>
      )}
    </div>
  )
}
