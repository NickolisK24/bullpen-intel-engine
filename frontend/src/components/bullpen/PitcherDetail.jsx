import { lazy, Suspense, useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { getPitcherFatigue } from '../../utils/api'
import { LoadingPane, ErrorState } from '../UI'
import PitcherProfileShell from './PitcherProfileShell'
import PitcherOverview from './PitcherOverview'
import { applyRouteMetadata } from '../RouteMetadata'
import { metadataForVerifiedPitcher } from '../../utils/publicRouteMetadata'

// Register a component (React.lazy for optional modules) when its bounded reader ships.
const modules = [
  { id: 'overview', label: 'Overview', Component: PitcherOverview },
  { id: 'workload', label: 'Workload & Deployment', Component: lazy(() => import('./PitcherWorkload')) },
  { id: 'performance', label: 'Performance', Component: lazy(() => import('./PitcherPerformanceTab')) },
  { id: 'arsenal', label: 'Arsenal', Component: lazy(() => import('./PitcherArsenal')) },
  { id: 'game-log', label: 'Game Log', Component: lazy(() => import('./PitcherGameLog')) },
  { id: 'history', label: 'History & Evidence' },
]
const published = modules.filter(module => module.Component)

export default function PitcherDetail({ pitcherId }) {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const tab = params.get('tab')
  const throughKey = { workload: 'workThrough', performance: 'perfThrough', arsenal: 'arsThrough', 'game-log': 'logThrough' }[tab]
  const ageOn = throughKey ? params.get(throughKey) : null
  const { data, loading, error, refetch } = useFetch(
    options => getPitcherFatigue(pitcherId, options), [pitcherId],
  )
  useEffect(() => {
    const metadata = !error && metadataForVerifiedPitcher(location.pathname, data?.pitcher)
    if (metadata) applyRouteMetadata(metadata)
  }, [location.pathname, location.search, data, error])
  if (loading) return <div className="card min-h-80"><h1 className="sr-only">Pitcher</h1><LoadingPane message="Loading pitcher..." /></div>
  if (error || !data?.pitcher) return <div className="card min-h-80"><h1 className="sr-only">Pitcher unavailable</h1>
    <ErrorState message={error || 'Pitcher identity unavailable.'} onRetry={refetch} /></div>

  function selectTab(id) {
    setParams(previous => {
      const next = new URLSearchParams(previous)
      next.set('tab', id)
      return next
    }, { preventScrollReset: true })
  }
  return <PitcherDetailContent data={data} pitcherId={pitcherId} tab={tab} ageOn={ageOn} onSelect={selectTab} />
}

export function PitcherDetailContent({ data, pitcherId, tab, ageOn, onSelect }) {
  const active = published.find(module => module.id === tab) || published[0]
  const Content = active.Component
  function navigate(event, index) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, Home: -index, End: published.length - 1 - index }
    if (!(event.key in offsets)) return
    event.preventDefault()
    const next = (index + offsets[event.key] + published.length) % published.length
    event.currentTarget.parentElement.children[next].focus()
    if (published[next].id !== active.id) onSelect?.(published[next].id)
  }

  const current = data.arm_context?.mode === 'current' && data.freshness?.is_current !== false
    && !data.freshness?.fail_closed && !data.freshness?.is_stale
  return <PitcherProfileShell data={data} current={current}
    ageOn={active.id === 'overview' ? data.pitcher?.age_as_of : ageOn}>
    <div role="tablist" aria-label="Pitcher profile" className="flex flex-wrap border-b border-dirt">
      {published.map((module, index) => <button type="button" role="tab" key={module.id}
        id={`pitcher-tab-${module.id}`} aria-controls={`pitcher-panel-${module.id}`} aria-selected={module === active}
        tabIndex={module === active ? 0 : -1} onKeyDown={event => navigate(event, index)}
        onClick={() => { if (tab !== module.id) onSelect?.(module.id) }}
        className="min-h-11 border-b-2 border-transparent px-2 sm:px-4 font-mono text-xs sm:text-sm text-chalk300 aria-selected:border-amber aria-selected:text-amber focus-visible:ring-2 focus-visible:ring-amber">
        {module.label}
      </button>)}
    </div>
    <div role="tabpanel" tabIndex={0} id={`pitcher-panel-${active.id}`} aria-labelledby={`pitcher-tab-${active.id}`}>
      <Suspense fallback={<LoadingPane message={`Loading ${active.label}…`} />}>
        <Content key={active.id} pitcherId={pitcherId} data={data} current={current} onSelect={onSelect} />
      </Suspense>
    </div>
  </PitcherProfileShell>
}
