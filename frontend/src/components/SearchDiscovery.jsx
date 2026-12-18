import { useLocation } from 'react-router-dom'
import identities from '../generated/search-identities.json'

export default function SearchDiscovery() {
  const {pathname,search} = useLocation()
  if (pathname === '/stories' && identities.stories) return <section className="mx-auto max-w-6xl px-6 py-4">
    <h2>Published stories through {identities.stories.date}</h2>
    <ul>{identities.stories.cards.map(card => <li key={card.href+card.title}><a href={card.href}>{card.title}</a></li>)}</ul>
  </section>
  if (!['/', '/bullpen','/search','/dashboard'].includes(pathname) || (pathname === '/bullpen' && search)) return null
  return <details className="mx-auto max-w-6xl px-6 pb-4">
    <summary className="cursor-pointer text-sm text-chalk300">Team boards and historical research</summary>
    <ul className="grid gap-2 py-3 sm:grid-cols-2 lg:grid-cols-3">{identities.teams.map(team =>
      <li key={team.abbr}>
        {team.board && <a className="underline" href={'/bullpen?view=board&team=' + team.abbr}>{team.name}</a>}
        {' '}<a className="underline" href={'/history/team/' + team.abbr}>{team.abbr} history</a>
      </li>
    )}</ul>
  </details>
}
