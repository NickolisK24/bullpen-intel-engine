import { Link, useLocation } from 'react-router-dom'
import { innings } from './HistoryWorkload'

export default function TeamWindowWorkload({ work }) {
  const location = useLocation()
  if (!work) return null
  const { totals, contributors, top_three: top, games } = work
  const dates = work.start + ' – ' + work.through
  function profile(id) {
    const params = new URLSearchParams({ tab: 'workload', workClub: work.team_id, workScope: 'relief',
      teamReturn: location.pathname + location.search, workCompetition: work.competition, workFrom: work.start, workThrough: work.through })
    return '/pitcher/' + id + '?' + params
  }
  const gamesLink = row => <a className="underline" href={'https://www.mlb.com/gameday/' + row.game_pk}>
    {row.date} · {row.game_pk}</a>
  return <section aria-label="Selected bullpen workload" className="card mb-4 space-y-2 p-4 text-sm">
    <h2 className="font-display text-xl">Bullpen workload by contributor</h2>
    <p>{dates} · {work.competition} · Retrospective workload from the MLB schedule and credited pitching lines for the club represented in each game.</p>
    {totals ? <>
      <p>{totals.games} completed games · {totals.appearances} relief appearances by {totals.pitchers} pitchers · {totals.outs} outs ({innings(totals.outs)} IP) · {totals.pitches ?? 'Unverified'} relief pitches</p>
      {top && <p>{top.arm_count === 1 ? 'Sole pitch contributor' : top.arm_count === 2 ? 'Top two by pitch count' : 'Top three by pitch count'} · {top.pitches} of {totals.pitches} pitches ({top.share}%)</p>}
      <p>Share uses the selected club’s total relief pitches. Equal counts share a rank. Open a pitcher’s evidence for games and usage patterns.</p>
      {contributors.map(arm => <details className="border-t border-line-default" key={arm.id}>
        <summary className="min-h-11 cursor-pointer py-2">{arm.rank && '#' + arm.rank + ' · '}{arm.name} · {arm.pitches ?? 'Unverified'} pitches {arm.share != null && '(' + arm.share + '%)'} · {arm.appearances} {arm.appearances === 1 ? 'appearance' : 'appearances'} · {arm.outs} outs ({innings(arm.outs)} IP)</summary>
        <Link className="underline" to={profile(arm.id)}>Workload &amp; Deployment for this window</Link>
        <ul>{arm.evidence.map(row => <li key={row.game_pk}>{gamesLink(row)} · {row.outs} outs · {row.pitches ?? 'Unknown'} pitches</li>)}</ul>
      </details>)}
      {[['Consecutive calendar dates', 'consecutive'], ['Multi-inning relief · four or more outs in one game', 'multi_inning']].map(([label, key]) =>
        <details key={key}><summary className="min-h-11 cursor-pointer py-2">{label}</summary>
          {contributors.some(a => a[key].length) ? contributors.filter(a => a[key].length).map(a =>
            <p key={a.id}>{a.name} · {a[key].map(r => <span className="mr-2" key={r.game_pk}>{gamesLink(r)} ({r.outs} outs)</span>)}</p>) : <p>None in the selected games.</p>}
        </details>)}
    </> : <p>{work.status === 'no_completed_games' ? 'No completed games in this selection.' : 'Team totals and shares unavailable. The selected population could not be fully reconciled.'}</p>}
    {work.status === 'missing_pitch_counts' && <p>Missing pitch counts withhold the team pitch total, ranks and shares.</p>}
    {!!games.length && <details><summary className="min-h-11 cursor-pointer py-2">Completed-game evidence ({games.length})</summary>
      {games.map(g => <p key={g.game_pk}>{gamesLink(g)} · {g.venue === 'home' ? 'vs' : 'at'} {g.opponent_label} · Game {g.number ?? 'order unverified'} · {g.reason ? g.reason.replaceAll('_',' ') : g.starter_outs + ' starter outs · ' + g.relief_outs + ' relief outs'}</p>)}
    </details>}
  </section>
}
