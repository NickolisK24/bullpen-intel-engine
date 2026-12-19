import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { getTrustProjection, getSyncStatus, getTeamArchive } from '../../utils/api'
import { freshnessDataThrough } from '../dashboard/syncStatusView'
import { getDataProvenance } from '../bullpen/board/tonightsBullpenBoardView'
import { ResearchEvidence, UsageReview, coverage, day, instant, heading, linkStyle } from './ResearchEvidence'
import { processingStatus, readCalendar, latestVerifiedUpdate } from './trustStatus'

const latestReview = coverage.seasons.map(s=>s.last).filter(Boolean).sort().at(-1)
const fetchCalendar = options => readCalendar(options,latestReview)
const fetchArchive = options => getTeamArchive('AZ','season=2026',options)
const resources = [
  ['/methodology','Methodology'],['/how-to-read','How to Read'],['/bullpen','Team Bullpens'],
  ['/history/team/AZ','Historical team research'],['/pitcher/722','Paul Blackburn’s reliever research'],
  ['/media','Media & Press'],
]
function StatusItem({name,children}){
  return <div className="rounded border border-dirt bg-field/60 p-4"><dt className="mb-2 font-mono text-xs text-chalk300">{name}</dt>
    <dd className="font-semibold text-chalk100">{children}</dd></div>
}
export function publicationLabel(request,sync={}){
  if (request.error || request.staleWithError) return 'Publication service unavailable'
  if (!sync.error && sync.data?.status==='failed' && sync.data?.sync?.failed_stage==='dashboard_snapshot') return 'Latest publication attempt failed'
  if (!request.data) return request.loading?'Checking publication':'Publication status unknown'
  const {reason,status,freshness}=request.data
  if (status==='snapshot_unavailable' || freshness?.fail_closed) {
    if (['dashboard_snapshot_slate_coverage_missing','dashboard_snapshot_slate_coverage_incomplete','dashboard_snapshot_appearance_ledger_incomplete'].includes(reason)) return 'Publication withheld for incomplete game evidence'
    if (/build_failed|publication_failed|validation_failed/.test(reason||'')) return 'Publication failed'
    return 'Current bullpen availability is unavailable'
  }
  const p=getDataProvenance(freshness)
  if (p.state==='previous_failed') return 'Publication failed · previous edition retained'
  if (freshness?.freshness_state==='limited' || freshness?.freshness_state==='partial') return 'Partial publication'
  if (!p.dataThrough) return 'Publication status unknown'
  return p.isLive?'Current publication available':p.label
}
function Retry({request,label}){
  return request?.error ? <button className={linkStyle} onClick={request.refetch}>Retry {label}</button> : null
}
export default function DataTrust(){
  const dashboard=useFetch(getTrustProjection)
  const sync=useFetch(getSyncStatus)
  const calendar=useFetch(fetchCalendar)
  const archive=useFetch(fetchArchive)
  return <DataTrustView {...{dashboard,sync,calendar,archive}}/>
}
export function DataTrustView({dashboard,sync,calendar={},archive={}}){
  const season=calendar.error ? null : calendar.data
  const processed=processingStatus(sync,season)
  const served=dashboard.data?.freshness
  const available=!dashboard.error && !served?.fail_closed && dashboard.data?.status!=='snapshot_unavailable'
  const servedThrough=available && freshnessDataThrough(served)
  const checkedPublication=publicationLabel(dashboard,sync)
  const pub=checkedPublication==='Current publication available' && season?.latest && servedThrough && season.latest>servedThrough
    ? 'Published edition trails the latest final' : checkedPublication
  const archived=archive.data?.contract==='team_archive_v1' && archive.data?.coverage?.verified>0 &&
    archive.data.rows?.find(r=>r.kind==='edition' && /^\/share\/[a-z\d]+$/.test(r.href) && /^[a-f0-9]{64}$/.test(r.revision))
  const history=dashboard.data?.historical_workload
  const historicalDay=!dashboard.error && history?.snapshot_id>0 && dashboard.data?.reason==='dashboard_snapshot_freshness_fail_closed' ? history.data_through : null
  const latest=[latestReview,historicalDay,processed==='Latest completed slate verified' && season.latest].filter(Boolean).sort().at(-1)
  const activeRun=sync.data?.sync
  const failure=activeRun?.failed_stage || sync.data?.last_successful_sync_run?.failed_stage
  const livePublication=available && dashboard.data?.snapshot?.published_at
  const latestPublication=[coverage.publication,livePublication].filter(Boolean).sort((a,b)=>Date.parse(instantISO(a))-Date.parse(instantISO(b))).at(-1)
  return <article className="mx-auto max-w-5xl space-y-9 p-4 text-sm leading-6 text-chalk300 sm:p-6 lg:p-8">
    <header className="border-b border-dirt pb-5"><h1 className="font-display text-4xl tracking-wide text-chalk100">Data &amp; Trust</h1>
      <p className="mt-3 max-w-3xl text-lg">What’s published, which games you can research, and how to check the evidence behind a bullpen or reliever read.</p></header>
    <section aria-labelledby="platform"><h2 className={heading} id="platform">Platform status</h2>
      <dl className="my-4 grid gap-3 sm:grid-cols-2">
        <StatusItem name="Baseball calendar">{season?.context || (calendar.loading?'Checking MLB schedule':'Calendar unconfirmed')}</StatusItem>
        <StatusItem name="Current bullpen publication">{pub}</StatusItem>
        <StatusItem name="Historical research">{archive.error?'Archive service unavailable · dated inventory below':archived?'Dated team editions available':archive.loading?'Checking the archive':'Live archive availability unconfirmed'}</StatusItem>
        <StatusItem name="Competitive-game processing">{processed}</StatusItem>
      </dl>
      {season?.context==='Offseason' && <p>No competitive game is scheduled today. The offseason calendar explains the pause in games. Publication and processing are checked separately.</p>}
      {season?.today && <p>MLB schedule for {day(season.today)} (Eastern time). {season.latest && <>Latest listed final: {day(season.latest)}.</>}</p>}
      {dashboard.data?.reason==='dashboard_snapshot_freshness_fail_closed' && !dashboard.error && <p>The publication check withheld the current bullpen read. Its workload age limit protects current availability labels. The historical record remains dated to the games it covers.</p>}
      {servedThrough && <p>Publication data through {day(servedThrough)}. {getDataProvenance(served).completedGamesLine}.</p>}
      {pub==='Partial publication' && <p>Coverage for the represented date is incomplete. A current read is withheld.</p>}
      {failure && <p>The last reported processing attempt identified a failed stage. A later successful publication must be verified separately.</p>}
      <div className="flex flex-wrap gap-3"><Retry request={dashboard} label="publication"/><Retry request={sync} label="system check"/><Retry request={archive} label="archive"/><Retry request={calendar} label="calendar"/></div>
    </section>
    <section id="freshness-update-schedule"><h2 className={heading}>Freshness and coverage detail</h2>
      <p className="my-3">BaseballOS updates after completed MLB games. A successful check can finish without writing new baseball data.</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        <StatusItem name="Latest verified competitive-game date">{day(latest)}</StatusItem>
        <StatusItem name="Latest system check">{instant(sync.data?.last_checked)}{sync.error && ' · latest request failed'}</StatusItem>
        <StatusItem name="Last verified research-data update">{instant(latestVerifiedUpdate(instantISO(coverage.update),sync))}</StatusItem>
        <StatusItem name="Last verified dashboard publication">{instant(latestPublication)}</StatusItem>
      </dl>
      <p className="mt-3">The inventory checked {instant(coverage.checked)} records new pitching lines and observed writes or corrections to pitches, rosters and transactions. A newer successful run advances the update time when it records new pitching lines. A newer verified edition advances the publication time. An edition can be published after its last represented game.</p>
    </section>
    <section><h2 className={heading}>Data sources and provenance</h2>
      <p className="mt-2">MLB’s schedule identifies games and their status. Official box scores supply pitching lines, starters and clubs. MLB play-by-play supplies individual pitch events and available measurements. Dated roster responses and transaction records document separate observations of membership and movement.</p>
      <p className="mt-2">BaseballOS connects records using MLB game and player IDs. It derives workload totals, rest intervals and availability labels from recorded appearances. Open a team’s history or a reliever’s game log to inspect dates, clubs and underlying games.</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        <li><a className={linkStyle} href="https://www.mlb.com/schedule">MLB schedule</a></li>
        <li><a className={linkStyle} href="https://www.mlb.com/gameday/849799">October 28, 2026 World Series game</a></li>
        {archived && !archive.error && <li><Link className={linkStyle} to={archived.href}>Inspect a dated Arizona edition</Link></li>}
      </ul>
    </section>
    <ResearchEvidence/>
    <section><h2 className={heading}>Data integrity and evidence standards</h2>
      <p className="mt-2">A represented game date, a source observation and a publication time describe different events. Club workload uses the club credited in that game’s pitching line. Conflicting or unresolved club evidence is excluded from club totals. A missing measurement stays unknown; a recorded zero is a value.</p>
      <p className="mt-2">Current reads require a qualified publication. Historical editions retain their original identity and evidence. Later corrections can change a reconciled game record or supersede an edition. Older editions can lack the roster boundary needed to reconstruct the original active bullpen.</p>
    </section>
    <UsageReview/>
    <section><h2 className={heading}>Research limitations</h2>
      <p className="mt-2">Game records show who pitched and what was recorded. They cannot establish bullpen warmups, health, managerial intent or a future appearance. Missing games, conflicting identities and incomplete tracking limit the conclusions a research window supports.</p>
    </section>
    <nav aria-label="Supporting resources"><h2 className={heading}>Supporting resources</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">{resources.map(([href,label])=><li key={href}><Link className={linkStyle} to={href}>{label}</Link></li>)}
      <li><a className={linkStyle} href="mailto:baseballoshq@gmail.com">Contact BaseballOS</a></li></ul>
    </nav>
  </article>
}
function instantISO(value){
  const iso=value.replace(' ','T')
  return /(?:Z|[+-]\d\d:\d\d)$/.test(iso)?iso:iso+'Z'
}
