import identities from '../generated/search-identities.json' with { type: 'json' }

const teams = new Map(identities.teams.map(team => [team.abbr, team]))
const teamIds = new Map(identities.teams.map(team => [String(team.id), team]))
const pitchers = new Map(identities.pitchers.map(([id,name]) => [String(id), name]))
const withheld = new Set((identities.withheld || []).map(String))
export function verifiedWithheldPitcher(id) { return withheld.has(id) }
export const storyEdition = identities.stories
export const site = 'https://baseballos.app'

export function searchIdentity(pathname, search = '') {
  const params = new URLSearchParams(search)
  if (pathname === '/bullpen') {
    const view = params.get('view') || 'board'
    if (view !== 'board' || params.has('pitcher')) return null
    const key = params.get('team')
    if (!key) return null
    const team = teams.get(key.toUpperCase()) || teamIds.get(key)
    if (!team?.board) return null
    const path = '/bullpen?view=board&team=' + team.abbr
    return { path, file: 'team-' + team.abbr, title: team.board.title, description: team.board.description }
  }
  if (pathname.startsWith('/history/team/')) {
    const team = teams.get(pathname.slice('/history/team/'.length))
    // The retained publication evidence belongs to the 2026 archive. Earlier
    // game selections use the existing season-neutral research entry.
    if (!team || (params.has('season') && params.get('season') !== '2026')) return null
    return { path: pathname, file: 'archive-' + team.abbr,
      title: team.name + ' Bullpen History & Research | BaseballOS',
      description: 'Explore the ' + team.name + ' 2026 bullpen archive, dated publications and pitcher research. Coverage varies by date.' }
  }
  if (pathname.startsWith('/pitcher/')) {
    const id = pathname.slice('/pitcher/'.length)
    const name = pitchers.get(id)
    if (!name) return null
    return { name, path: pathname, file: 'pitcher-' + id, title: name + ' Pitching Research | BaseballOS',
      description: 'Explore ' + name + '’s recorded pitching appearances, workload and dated relief evidence in BaseballOS.' }
  }
  return null
}

export function archiveSeasonSupported(params) {
  const seasons = params.getAll('season')
  return !seasons.length || (seasons.length === 1 && (seasons[0] === '2026' ||
    ((!params.has('view') || params.get('view') === 'games') && ['2023','2024','2025'].includes(seasons[0]))))
}

export function duplicateParameters(params) {
  return new Set(params.keys()).size !== [...params.keys()].length
}
