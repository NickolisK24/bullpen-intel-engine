import { useEffect, useState } from 'react'
import { fetchPublicShareArtifact } from '../../../utils/publicShareArtifact'
import { Link, useSearchParams } from 'react-router-dom'
import { useFetch } from '../../../hooks/useFetch'
import { getTeamOrganization } from '../../../utils/api'

const link = 'inline-flex min-h-11 items-center text-brand-blue underline'
const scopeNames = { active: 'Active roster', '40Man': '40-man roster' }

function RosterList({ scope, roster, day, team, links, club }) {
  const label = scopeNames[scope]
  if (!roster) return <p className="py-2">{label} · No reviewed observation is available here for this date.</p>
  if (roster.quality === 'withheld') {
    return <p className="py-2">{label} · Conflicting organizational evidence prevents a complete list for this date.</p>
  }
  const partial = roster.quality !== 'qualified'
  return <details className="border-t border-dirt py-2">
    <summary className="cursor-pointer py-2 font-semibold">{label} · {roster.players.length} {roster.quality === 'partial_position' ? 'individually verified pitching identities' : 'listed pitchers and two-way players'}</summary>
    {partial && <p className="text-sm text-chalk300">{roster.quality === 'partial_position' ? 'Position evidence conflicts for other listed players. The full pitching population is unknown.' : 'The listed pitching identities agree. Conflicting status evidence prevents complete roster qualification.'}</p>}
    <ul className="divide-y divide-dirt">{roster.players.map(([mlb,name,position,status]) =>
      <li className="flex flex-wrap items-center justify-between gap-x-3 py-1" key={mlb}>
        {links[mlb] ? <Link className={link} to={'/pitcher/'+links[mlb]+'?'+new URLSearchParams({orgClub:club,orgDate:day})}>{name}</Link> : <a className={link} href={'https://www.mlb.com/player/'+mlb}>{name} · MLB player record</a>}
        <span className="text-sm text-chalk300">{position} · {status ? (partial ? 'Reported status: ' : '') + status : 'Status unresolved'}</span>
      </li>)}</ul>
    <a className={link} href={'https://statsapi.mlb.com/api/v1/teams/'+team+'/roster?'+new URLSearchParams({date:day,rosterType:scope})}>MLB {label.toLowerCase()} observation · {day}</a>
    <p className="break-all text-xs text-chalk300">Retained observation {roster.observation} · SHA-256 {roster.sha256}</p>
  </details>
}

function OriginalEditionReturn({club}) {
  const [edition,setEdition] = useState(null)
  useEffect(() => {
    const source = document.referrer && new URL(document.referrer)
    const id = source?.origin === window.location.origin && /^\/share\/([a-z0-9]{32})\/?$/.exec(source.pathname)?.[1]
    if (!id) return
    let current = true
    fetchPublicShareArtifact(id).then(({artifact}) => {
      if (current && artifact?.team?.team_abbreviation === club && artifact?.product_date)
        setEdition({id,day:artifact.product_date,club})
    })
    return () => { current = false }
  },[club])
  if (edition?.club !== club) return null
  return <p><Link className={link} to={'/bullpen?' + new URLSearchParams({team:club,orgDate:edition.day})}>Research the edition date · {edition.day}</Link> · <a className={link} href={'/share/'+edition.id+'/'}>Original edition and correction</a></p>
}

export default function TeamPersonnel({ team }) {
  const [params,setParams] = useSearchParams()
  const date = params.get('orgDate') || ''
  const id = Number(team.team_id)
  const read = useFetch(options => getTeamOrganization(id,date,options),[id,date])
  const data = read.data?.team_id === id && (!date || date === read.data.day) && !read.error && !read.loading ? read.data : null
  const club = team.team_abbreviation
  const archive = '/history/team/'+club
  const game = data?.last_game
  const start = game && new Date(Date.parse(game.day+'T00:00:00Z')-6*86400000).toISOString().slice(0,10)
  const gameParams = game && new URLSearchParams({view:'games',season:game.day.slice(0,4),from:start,through:game.day,competition:game.competition})
  return <section aria-label="Team personnel and competitive research" className="card my-4 space-y-4 p-4 sm:p-6">
    <h2 className="font-display text-2xl text-chalk100">{team.team_name} pitching staff</h2>
    <OriginalEditionReturn club={club} />
    <label className="block text-sm">Roster observation date <input type="date" min="2023-01-01" max={data?.latest} value={date || data?.day || ''}
      onChange={e=>{const next=new URLSearchParams(params);if(e.target.value)next.set('orgDate',e.target.value);else next.delete('orgDate');setParams(next)}}
      className="ml-2 min-h-11 rounded border border-dirt bg-field px-2"/></label>
    {read.error ? <p>Roster evidence could not be read. <button className={link} onClick={read.refetch}>Retry</button></p> : !data ? <p>Reading the dated roster…</p> : <>
      <p>{date ? 'Selected roster observation' : 'Latest reviewed roster observation'} · {data.day}. The two lists overlap. Pitching in relief is established separately from game records.</p>
      {Object.keys(scopeNames).map(scope=><RosterList key={scope} scope={scope} roster={data.lists[scope]} day={data.day} team={id} club={club} links={data.links}/>)}
      {game && <div><h3 className="font-semibold">Who actually pitched in relief?</h3>
        <Link className={link} to={archive+'?'+gameParams}>Game workload · {start} to {game.day} · {game.competition}</Link>
      </div>}
      <details className="border-t border-dirt pt-2"><summary className="cursor-pointer py-2 font-semibold">Documented personnel moves · {data.movement_start} to {data.day}</summary>
        <p className="text-sm text-chalk300">{data.qualified_movement_days} of {data.movement_days} league dates qualified. Same-day moves share a date. Their order within that day can be uncertain. Each listed move has an MLB transaction and a matching dated pitching identity with a participating club.</p>
        {data.withheld_days.length > 0 && <p className="mt-2 text-sm">Withheld transaction dates · {data.withheld_days.join(', ')}. Individual events on these dates cannot be displayed.</p>}
        {data.movements.length ? <ul className="divide-y divide-dirt">{data.movements.map(m=><li className="py-2" key={m.observation+'-'+m.source_index}>
          <strong>{m.transaction_date} · {m.name}</strong> · {m.label}
          <p>{[m.from_team,m.to_team].filter(Boolean).join(' → ')}{m.retroactive_date && ' · Retroactive to '+m.retroactive_date}{m.effective_date && ' · Effective '+m.effective_date}</p>
          <a className={link} href={'https://statsapi.mlb.com/api/v1/transactions?'+new URLSearchParams({playerId:m.mlb_id,startDate:m.transaction_date,endDate:m.transaction_date})}>MLB transaction {m.transaction_id}</a>
        </li>)}</ul> : <p>No qualified public movement is available for this selection.</p>}
      </details>
    </>}
    <Link className={link} to={archive}>Explore {club} editions and historical games</Link>
  </section>
}
