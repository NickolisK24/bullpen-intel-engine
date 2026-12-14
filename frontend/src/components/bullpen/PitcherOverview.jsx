import { useState } from 'react'
import { getAvailabilityExplanation } from '../../utils/api'
import { normalizeAppearance } from '../../utils/appearanceLanguage'
import AvailabilitySummary from './AvailabilitySummary'
import RecentWorkPanel from './RecentWorkPanel'
import { PitcherPerformance, PitcherPublicationHistory } from './PitcherPerformanceHistory'
import PitcherTrends, { WorkloadChart } from './PitcherTrends'
import WorkloadPatterns from './WorkloadPatterns'
import ObservedDeployment from './ObservedDeployment'

const panel = 'card min-w-0 p-3 sm:p-4'

export default function PitcherOverview({ data, pitcherId, current, onSelect }) {
  const [historyOpen, setHistoryOpen] = useState(null)
  const { current_fatigue: cf, availability, workload_signal: representedWorkload,
    roster_status: rosterStatus, freshness, last_workload_appearance: lastWorkloadAppearance,
    recent_work: recentWork = null, recent_work_status: recentWorkStatus, deployment_context: deploymentContext,
    public_role_read: role } = data
  const workloadSignal = current ? representedWorkload : null
  const mostRecentAppearance = normalizeAppearance(lastWorkloadAppearance)
  const coverage = freshness?.slate_coverage

  const hasPerformance = Boolean(data.performance?.recent || data.performance?.season)

  return <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
    <div className={`grid min-w-0 gap-3 ${hasPerformance ? '' : 'lg:row-span-2'}`}>
      <div className={panel}>
        {current && availability ? <AvailabilitySummary availability={availability} workloadSignal={workloadSignal}
          rosterStatus={rosterStatus} freshness={freshness} lastAppearance={mostRecentAppearance}
          fetchExplanation={pitcherId ? () => getAvailabilityExplanation(pitcherId) : null} />
          : <section><h2 className="font-display text-xl text-chalk100">Availability</h2>
            <p className="mt-2 text-sm text-chalk400">Current availability is not available for this pitcher yet.</p>
          </section>}
        {role?.reason && <div className="mt-2">
          <h3 className="font-display text-lg text-chalk100">Observed role evidence</h3>
          <p className="text-sm text-chalk300">{role.reason}</p>
          {(role.evidence?.length > 0 || role.limitations?.length > 0) && <details className="mt-2 text-sm text-chalk400">
            <summary className="cursor-pointer py-2 text-sm">Usage sample and limitations</summary>
            <ul className="list-disc space-y-1 pl-5">{[...(role.evidence || []), ...(role.limitations || [])].map(line => <li key={line}>{line}</li>)}</ul>
          </details>}
        </div>}
      </div>
      <div className={panel}><RecentWorkPanel pitcherId={pitcherId} payload={recentWork} inningsLastSevenDays={cf?.innings_last_7_days}
        inningsRecordedAt={cf?.calculated_at?.slice(0, 10)}
        error={!recentWork || recentWorkStatus?.status === 'unavailable' ? 'recent_work_unavailable' : null} /></div>
    </div>
    <div className="grid min-w-0 gap-3">
      <div className={panel}><WorkloadChart work={recentWork} />
        {onSelect && <button type="button" className="mt-2 min-h-10 text-sm text-amber hover:underline" onClick={() => onSelect('workload')}>Explore workload and deployment →</button>}</div>
      <div className="card min-w-0"><PitcherPerformance performance={data.performance} />{onSelect && <button type="button" className="min-h-10 text-sm text-amber hover:underline" onClick={() => onSelect('performance')}>Explore pitching performance →</button>}</div>
    </div>
    <div className="card divide-y divide-dirt px-3 sm:px-4 lg:col-span-2">
      <div className="grid items-start gap-x-5 py-1 sm:grid-cols-2">
        <WorkloadPatterns workloadSignal={workloadSignal} />
        <ObservedDeployment context={deploymentContext} />
      </div>
      <PitcherTrends pitches={data.season_pitch_characteristics} deployment={data.published_deployment} />
    </div>
    <section className={`${panel} ${hasPerformance ? 'lg:col-span-2' : 'lg:col-start-2 lg:row-start-2'}`}>
      <h2 className="font-display text-xl text-chalk100">Sources and freshness</h2>
      <dl className="mt-2 grid gap-x-5 gap-y-1 text-xs sm:grid-cols-2">
        {[
          ['Workload through', freshness?.data_through],
          ['Current workload evaluated on', freshness?.product_current_date],
          [current ? 'Availability reference' : 'Historical availability reference', freshness?.availability_reference_date],
          ['Last successful public data sync', freshness?.last_successful_sync],
          ['Game processing', coverage?.coverage_known && coverage.games_fully_ingested != null && coverage.games_scheduled != null
            ? `${coverage.games_fully_ingested} of ${coverage.games_scheduled} scheduled games processed${coverage.slate_date ? ` · ${coverage.slate_date}` : ''}` : null],
        ].map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-x-3 border-t border-dirt pt-2">
          <dt className="text-chalk400">{label}</dt><dd className="break-words font-mono text-chalk200">{value || 'Unavailable'}</dd>
        </div>)}
      </dl>
      {freshness?.limitations?.map(line => <p key={line} className="mt-2 text-xs text-chalk400">{line}</p>)}
      {pitcherId && <div className="mt-2 border-t border-dirt">
        <button type="button" aria-expanded={historyOpen === true} aria-controls="pitcher-published-history"
          className="inline-flex min-h-11 items-center gap-3 font-display text-xl text-chalk100 hover:text-amber"
          onClick={() => setHistoryOpen(open => !open)}>Published role and arm reads <span aria-hidden="true">{historyOpen ? '−' : '+'}</span></button>
        <div id="pitcher-published-history" hidden={!historyOpen}>{historyOpen !== null &&
          <PitcherPublicationHistory key={freshness?.data_through} pitcherId={pitcherId} latest={freshness?.data_through} />}</div>
      </div>}
    </section>
  </div>
}
