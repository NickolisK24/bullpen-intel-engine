import { Link, useSearchParams } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { appearanceFilterOptions } from '../../utils/pitcherAppearanceFilters'
import { getPitcherAppearanceFilters, getPitcherWorkload } from '../../utils/api'
import { ErrorState, LoadingPane } from '../UI'
import { WorkloadChart } from './PitcherTrends'

const panel = 'card min-w-0 p-3 sm:p-4'
const heading = 'font-display text-xl tracking-wide text-chalk100'
const note = 'mt-1 text-xs leading-relaxed text-chalk400'
const field = 'mt-1 block h-10 w-full min-w-0 rounded border border-line-default bg-field px-2 text-sm text-chalk100'
const windows = [3, 5, 7, 14, 30]

function Facts({ items }) {
  return <dl className="mt-2 divide-y divide-dirt">{items.map(([label, value]) =>
    <div key={label} className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <dt className="text-chalk300">{label}</dt><dd className="text-right font-mono text-chalk100">{value ?? 'Unknown'}</dd>
    </div>)}</dl>
}

function Distribution({ title, domain, items }) {
  return <section className="mt-3"><h4 className="text-sm font-semibold text-chalk200">{title}</h4>
    {!domain.known_appearances ? <p className={note}>No qualified observations in {domain.appearances} relief outings.</p> : <>
      <p className={note}>{domain.known_appearances} of {domain.appearances} relief outings covered</p>
      <ul className="mt-1 space-y-1">{items.map(([label, count]) =>
        <li key={label} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2 text-xs text-chalk300">
          <span>{label}</span><span aria-hidden="true" className="h-1.5 rounded bg-field"><span className="block h-full rounded bg-signal"
            style={{ width: `${100 * count / domain.known_appearances}%` }} /></span><span className="text-right font-mono">{count}</span>
        </li>)}</ul></>}
  </section>
}

function WorkloadResults({ result, profile, inspectLast, last }) {
  const { summary: s, patterns: p, timeline, deployment: dep, coverage, filters, movement } = result
  const covered = k => `${s.known[k]}/${s.appearances} with counts`
  const observed = v => v ? 'Observed' : 'Unconfirmed'
  const role = profile.public_role_read
  const inherited = result.inherited
  const compared = movement?.signals?.filter(x => x.status === 'complete') || []
  const metrics = [
    ['Appearances', s.appearances, `${s.pitching_days} distinct pitching days`],
    ['Pitches', s.pitches, covered('pitches')], ['Batters faced', s.batters_faced, covered('batters_faced')],
    ['Innings pitched', s.innings, s.outs == null ? 'Recorded outs unavailable' : `${s.outs} recorded outs`],
  ]
  return <div className="space-y-3">
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">{metrics.map(([label, value, detail]) =>
      <div key={label} className="card min-w-0 px-3 py-2.5">
        <dt className="text-xs font-medium text-chalk300">{label}</dt>
        <dd className="mt-1 font-display text-3xl leading-none text-chalk100">{value ?? '—'}</dd>
        <dd className={note}>{detail}</dd>
      </div>)}</dl>
    <section className={panel}><h3 className={heading}>Share of team relief pitches</h3>
      {result.team_contribution ? <p>{result.team_contribution.club} · {result.team_contribution.pitches} of {result.team_contribution.team_pitches} relief pitches ({result.team_contribution.share}%) · <Link className="underline" to={'/history/team/' + result.team_contribution.club + '?' + new URLSearchParams({view:'games', from: filters.start, through: filters.through, competition: filters.competition})}>Team window and game evidence</Link></p>
        : <p className={note}>A matching qualified team denominator and individual relief sample are required.</p>}
    </section>
    {!s.appearances ? <section className={panel}>
      <h3 className={heading}>{result.status === 'unavailable' ? 'Appearance evidence incomplete' : 'No qualifying appearances recorded in this window.'}</h3>
      <p className={note}>{filters.start} – {filters.through} · {coverage.candidates} recorded candidates. Daily rest, deployment and change evidence is unavailable for this selection.</p>
      {inspectLast && <button type="button" className="mt-1 min-h-10 text-sm text-amber hover:underline" onClick={inspectLast}>
        View window through last recorded appearance · {last}</button>}
    </section> : <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 gap-3">
        <section className={panel}>
          <WorkloadChart title="Recorded appearance timeline" work={{ data_through: filters.through,
            workload_series: timeline, absence_sentence: result.status === 'unavailable' ? 'Appearance evidence is incomplete for this selection.' : 'No qualifying appearances recorded in this window.' }} />
          <p className={note}>Each bar represents one official game. Unmarked dates have no confirmed rest observation.</p>
          <Facts items={[[ 'Pitches per appearance', s.pitches_per_appearance ], ['Last appearance date', s.last_date]]} />
        </section>
        <section className={panel}><h3 className={heading}>Relief usage patterns</h3>
          <p className={note}>{p.relief_appearances} confirmed relief outings in the selected sample</p>
          <Facts items={[
            ['Multi-inning outings · 4+ outs', p.multi_inning],
            ['High-work outings · 25+ pitches', `${p.high_pitch} of ${p.pitch_counts_known} measured`],
            ['Longest recorded run', `${p.longest_recorded_streak} pitching days`],
            ['Back-to-back at window end', observed(p.back_to_back)],
            ['3 pitching days in final 4', observed(p.three_in_four)],
            ['4 pitching days in final 6', observed(p.four_in_six)],
          ]} />
          <details className="mt-2 border-t border-dirt text-sm"><summary className="cursor-pointer py-2 text-chalk200">Intervals between recorded outings</summary>
            <p className={note}>Full calendar dates between selected games. The first outing has no preceding game in this selection. Days off and short rest require complete daily coverage.</p>
            {timeline.length > 1 && <ol className="mt-1 divide-y divide-dirt">{timeline.slice(1).map((r,i) =>
              <li key={r.game_pk} className="flex justify-between gap-2 py-1 font-mono text-xs"><span>{timeline[i].date} → {r.date}</span><span>{r.full_dates_between} full days</span></li>)}</ol>}
          </details>
        </section>
      </div>
      <div className="grid min-w-0 gap-3">
        <section className={panel}><h3 className={heading}>Observed deployment</h3>
          {role?.label && <p className="mt-1 text-sm text-chalk200">{role.label} <span className="text-xs text-chalk400">· Profile read through {profile.freshness?.data_through || 'unknown date'}</span></p>}
          <p className={note}>Confirmed regular-season relief outings in this selection</p>
          <Distribution title="Entry inning" domain={dep.entry_inning} items={dep.entry_inning.by_inning.map(x => [`Inning ${x.inning}`, x.appearances])} />
          <Distribution title="Score at entry" domain={dep.score_context} items={['leading','tied','trailing'].map(k => [k,dep.score_context[k]])} />
          <Distribution title="Recorded leverage" domain={dep.leverage} items={['low','middle','high'].map(k => [k,dep.leverage[k]])} />
          <Facts items={[['Inherited runners scored', inherited.scored == null ? `Withheld · ${inherited.covered}/${inherited.sample} covered` : `${inherited.scored} of ${inherited.runners}`]]} />
        </section>
        <section className={panel}><h3 className={heading}>Changes in relief usage</h3>
          <p className="mt-1 text-sm text-chalk300">{movement?.public_label || 'No qualified change claim for this selection.'}</p>
          {compared.map(signal => {
            const late = signal.name === 'eighth_or_later_entry'
            return <div key={signal.name} className="mt-2"><h4 className="text-xs font-semibold">{late ? 'Eighth inning or later' : 'High recorded leverage'}</h4>
              <Facts items={[movement.prior_window, movement.recent_window].map(w => [
                `${w.start_date} – ${w.through_date}`,
                `${late ? w.eighth_or_later_appearances : w.high_leverage_appearances}/${late ? w.known_entry_appearances : w.known_leverage_appearances} known · ${w.appearances} outings`,
              ])} /></div>
          })}
          {!compared.length && <p className={note}>Comparison requires two adjacent seven-day samples for one club and season phase, with sufficient entry or leverage evidence.</p>}
        </section>
      </div>
    </div>}
    <details className={panel}><summary className="cursor-pointer font-display text-lg text-chalk100">Sources, role evidence and limitations</summary>
      <p className={note}>MLB game logs and official schedules · {filters.start} through {filters.through}, inclusive. These recorded facts may change with official corrections. This reconstruction has no immutable publication identity.</p>
      <Facts items={[['Qualified / candidates', `${s.appearances} / ${coverage.candidates}`],
        ...(s.last_date_games?.length ? [['Official game on last date' + (s.last_date_games?.length > 1 ? ' (multiple)' : ''), s.last_date_games?.join(', ')]] : []),
        ['Club attribution across candidates', ['resolved','unknown','conflict'].map(k => `${coverage.attribution[k] || 0} ${k}`).join(' · ')],
        ['Confirmed processing', `${coverage.processing_confirmed} of ${s.appearances}`],
        ...Object.entries(coverage.exclusions).map(([k,v]) => ['Excluded · ' + k.replaceAll('_',' '),v]),
        ['Profile availability reference', profile.freshness?.availability_reference_date]]} />
      <p className={note}>Totals require every qualifying outing to have the measurement. Missing pitch counts withhold the average. Relief entry requires fully processed play-by-play and one supported stint. Leverage uses recorded values only: low ≤ 0.85, high ≥ 1.50, middle between.</p>
      <h4 className="mt-3 text-sm font-semibold">Profile evidence through {profile.freshness?.data_through || 'unknown date'}</h4>
      <p className={note}>These profile samples keep their own dates when filters change.</p>
      {role?.label && <p className="mt-1 text-sm">{role.label} · {role.reason}</p>}
      {[...(role?.evidence || []), ...(role?.limitations || [])].map(line => <p key={line} className={note}>{line}</p>)}
    </details>
  </div>
}

export default function PitcherWorkload(props) {
  const [search, setSearch] = useSearchParams()
  const competition = search.get('workCompetition') || 'competitive'
  const scope = search.get('workScope') || 'all'
  const catalog = useFetch(options => getPitcherAppearanceFilters(props.pitcherId, { competition, scope }, options),
    [props.pitcherId, competition, scope])
  function reset() {
    setSearch(prev => {
      const next = new URLSearchParams(prev)
      for (const key of ['workFrom','workSeason','workThrough','workClub','workWindow','workCompetition','workScope']) next.delete(key)
      return next
    })
  }
  if (catalog.error) return <><ErrorState message={catalog.error} onRetry={catalog.refetch} />
    <button type="button" className="text-amber" onClick={reset}>Reset workload filters</button></>
  if (catalog.loading || catalog.data?.pitcher?.id !== Number(props.pitcherId) ||
      catalog.data.competition !== competition || catalog.data.scope !== scope) return <LoadingPane message="Loading appearance filters…" />
  const season = search.get('workSeason') || ''
  const club = search.get('workClub') || ''
  const date = search.get('workThrough') || ''
  const bounds = appearanceFilterOptions(catalog.data, season, club)
  const anchor = props.data.freshness?.data_through
  const profileContext = !club && !season && competition === 'competitive' && scope === 'all'
  const through = date || (profileContext ? anchor || bounds.last : bounds.last)
  const validWindow = !search.has('workWindow') || windows.map(String).includes(search.get('workWindow'))
  const validDate = !date || (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))
    && new Date(date).toISOString().slice(0, 10) === date)
  const archiveRange = search.has('workFrom') && date && club
  if (!validWindow || !validDate || (club && !bounds.clubs[club]) || (season && !bounds.seasons.some(s => String(s.year) === season)) ||
      (date && !archiveRange && !(profileContext && date === anchor) && (!bounds.first || date < bounds.first || date > bounds.last))) {
    return <section className={panel}><p>No recorded appearance evidence supports these filters.</p>
      <button type="button" className="mt-2 text-amber" onClick={reset}>Reset workload filters</button></section>
  }
  return <WorkloadSelection {...props} {...{bounds, through, season, club, scope, competition, anchor}}
    catalog={catalog.data} />
}

function WorkloadSelection({ data, pitcherId, current, bounds, through, season, club, scope, competition, anchor, catalog }) {
  const [search, setSearch] = useSearchParams()
  const window = search.get('workWindow') || '14'
  const start = search.get('workFrom')
  const query = { ...(start ? {from:start} : {window}), competition, scope, ...(season && { season }), ...(through && { through }), ...(club && { team_id: club }) }
  const { data: result, loading, error, refetch } = useFetch(options => through ? getPitcherWorkload(pitcherId, query, options) : Promise.resolve(null),
    [pitcherId, start, window, through, competition, scope, club, season])
  const matches = result?.pitcher?.id === Number(pitcherId) && (start ? result.filters?.start === start : result.filters?.window === Number(window))
    && (!through || result.filters.through === through) && result.filters.competition === competition
    && result.filters.scope === scope && result.filters.team_id === (club ? Number(club) : null)
    && result.filters.season === (season ? Number(season) : null)
  const last = bounds.last
  const inspectLast = !season && !club && scope === 'all' && competition === 'competitive' && last && last < through
    ? () => set('workThrough', last) : null
  function set(key,value) {
    setSearch(prev => {
      const next = new URLSearchParams(prev)
      next.delete('workFrom')
      if (key === 'workSeason') {
        if (!value && through) next.set('workThrough',through)
        else next.delete('workThrough')
      }
      if (key === 'workClub') {
        const range = appearanceFilterOptions(catalog, season, value)
        if (through < range.first || through > range.last) next.delete('workThrough')
      }
      if (value) next.set(key,value)
      else next.delete(key)
      return next
    }, { preventScrollReset: true })
  }
  const explicitDate = search.has('workThrough')
  const clubs = explicitDate ? (matches ? result.club_options : {}) : bounds.clubs
  const inputDate = start ? through : through >= bounds.first && through <= bounds.last ? through : ''
  return <div className="space-y-3"><section className={panel}>
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h2 className="font-display text-2xl text-chalk100">Workload &amp; Deployment</h2>
        <p className={note}>{current && through === anchor ? 'Recorded workload through the profile evidence date' : 'Historical recorded workload'}{through && ` · ${through}`}</p></div>
      <div role="group" aria-label="Workload window" className="flex rounded border border-line-default bg-field p-0.5">{windows.map(w =>
        <button type="button" key={w} aria-pressed={!start && String(w) === window} onClick={() => set('workWindow',String(w))}
          className="min-h-10 min-w-11 rounded px-2 font-mono text-sm text-chalk300 aria-pressed:bg-surface-raised aria-pressed:text-amber focus-visible:ring-2 focus-visible:ring-amber">{w}d</button>)}</div>
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-dirt pt-3 text-xs text-chalk300 sm:grid-cols-5">
      <label>Season<select className={field} value={season} onChange={e => set('workSeason',e.target.value)}>
        <option value="">By date</option>
        {bounds.seasons.map(s => <option key={s.year} value={s.year}>{s.year} · {s.coverage}</option>)}</select></label>
      <label>Through date<input type="date" style={{colorScheme: 'dark'}} value={inputDate} min={bounds.first} max={bounds.last} disabled={!bounds.first} className={`${field} pitcher-workload-date`}
        onChange={e => { if (e.target.validity.valid) set('workThrough',e.target.value) }} /></label>
      <label>Competition<select value={competition} onChange={e => set('workCompetition',e.target.value)} className={field}>
        <option value="competitive">All competitive</option><option value="regular">Regular season</option><option value="postseason">Postseason</option></select></label>
      <label>Club at appearance<select value={club} onChange={e => set('workClub',e.target.value)} className={field}><option value="">All clubs</option>
        {club && !clubs?.[club] && <option disabled value={club}>{bounds.clubs[club]} · no outings in window</option>}
        {Object.entries(clubs || {}).sort((a,b) => a[1].localeCompare(b[1])).map(([id,label]) => <option value={id} key={id}>{label}</option>)}</select></label>
      <label>Appearances<select value={scope} onChange={e => set('workScope',e.target.value)} className={field}>
        <option value="all">All outings</option><option value="relief">Relief only</option></select></label>
    </div>
    {!bounds.first && <p className={note}>No qualified appearance history for this selection.</p>}
  </section>
  {!through ? null : loading || (result?.summary && !error && !matches) ? <LoadingPane message="Loading recorded workload…" /> : error || !result?.summary ? <ErrorState message={error || 'Workload unavailable.'} onRetry={refetch} />
    : <WorkloadResults result={result} profile={data} inspectLast={inspectLast} last={last} />}</div>
}
