import { getCanonicalStoryFeed } from '../src/components/stories/storiesCanonicalFeedView.js'
import { writeFile, rename } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { PUBLIC_TEAM_ABBREVIATIONS } from '../src/utils/publicRouteMetadata.js'

const positive = n => Number.isSafeInteger(n) && n > 0
const digest = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
const date = s => typeof s === 'string' && /^2026-\d\d-\d\d$/.test(s)
const year = 2026

async function read(origin, route, refused = false) {
  const response = await fetch(new URL('/api/bullpen/' + route, origin), {
    redirect: 'error', signal: AbortSignal.timeout(45000),
  })
  if (response.status === 409 && refused) {
    const { error } = await response.json()
    if (['incomplete_appearance_population', 'official_source_refused'].includes(error)) return { refused: error }
  }
  if (!response.ok) throw new Error(route + ' HTTP ' + response.status)
  return response.json()
}

export function qualifyArchive(abbr, archive) {
  if (archive.contract !== 'team_archive_v1' || archive.season !== year || archive.view !== 'timeline'
    || archive.team?.team_abbreviation !== abbr || !positive(archive.team.team_id) || !archive.team.team_name
    || !Array.isArray(archive.rows) || !Number.isInteger(archive.coverage?.verified)) {
    throw new Error('Archive response mismatch for ' + abbr)
  }
  const editions = archive.rows.filter(row => row.kind === 'edition' && date(row.date) &&
    digest(row.revision) && /^[a-f0-9]{32}$/.test(row.id) && row.href === '/share/' + row.id)
  if (!archive.coverage.verified || !editions.length) return null
  return { abbr, id: archive.team.team_id, name: archive.team.team_name,
    season: year, verified: archive.coverage.verified, gaps: archive.coverage.gaps,
    editions: editions.slice(0,3).map(({href,date,revision,historical_notice}) => ({href,date,revision,historical_notice})) }
}

export function qualifyPitcher(person, ledger, clubIds) {
  if (ledger.refused) return null
  if (ledger.contract !== 'recorded_appearances_v1' || ledger.pitcher?.id !== person.id ||
    !positive(ledger.pitcher.mlb_id) || ledger.filters?.season !== year ||
    ledger.filters.scope !== 'relief' || !Array.isArray(ledger.appearances)) throw new Error('Ledger mismatch for ' + person.id)
  const rows = ledger.appearances.filter(row => row.pitcher_id === person.id && row.role === 'relief' &&
    row.attribution === 'resolved' && row.finality === 'final' && row.processing_confirmed === true &&
    date(row.game_date) && digest(row.source_revision) && positive(row.game_pk) && clubIds.has(row.team_id))
  if (new Set(rows.map(row => row.game_date)).size < 2) return null
  return { ...person, mlbId: ledger.pitcher.mlb_id, appearances: rows.slice(0,3).map(row => ({
    date: row.game_date, game: row.game_pk, club: clubIds.get(row.team_id), revision: row.source_revision,
  })) }
}

export function publishedStories(payload) {
  if (payload.capability !== 'public_stories_projection_v1') throw new Error('Unexpected stories projection')
  if (payload.freshness?.fail_closed || !payload.publication_authority || !payload.snapshot?.published_at ||
    !payload.freshness?.data_through || !Array.isArray(payload.stories?.items)) return null
  const items = payload.stories.items.filter(row => row.quality_status === 'published' && row.story_available)
  const feed = getCanonicalStoryFeed({...payload,stories:{...payload.stories,items,league_context:null}})
  const cards = feed.items.filter(card => card.href && card.narrative && card.title)
  if (!cards.length) return null
  return {date:payload.freshness.data_through, cards:cards.map(({title,href}) => ({title,href}))}
}

export async function collect(origin) {
  const teams = [], people = new Map(), clubIds = new Map(), pitchers = [], excluded = []
  for (const abbr of PUBLIC_TEAM_ABBREVIATIONS) {
    const base = 'teams/' + abbr + '/history/research?season=' + year
    const archive = await read(origin, base)
    const team = qualifyArchive(abbr, archive)
    if (!team) continue
    teams.push(team)
    clubIds.set(team.id, abbr)
    const trends = await read(origin, base + '&view=trends')
    if (trends.contract !== archive.contract || trends.season !== year || trends.view !== 'trends' ||
      trends.team?.team_id !== team.id || !Array.isArray(trends.pitchers)) throw new Error('Trends mismatch for ' + abbr)
    for (const {id,name} of trends.pitchers) {
      if (!positive(id) || typeof name !== 'string' || !name.trim() || (people.has(id) && people.get(id) !== name)) {
        throw new Error('Conflicting archive pitcher identity')
      }
      people.set(id,name)
    }
  }
  for (const [id,name] of [...people].sort(([a],[b]) => a-b)) {
    const ledger = await read(origin, 'pitchers/' + id + '/appearances?season=' + year + '&scope=relief&limit=5', true)
    const person = qualifyPitcher({id,name},ledger,clubIds)
    if (person) pitchers.push(person)
    else excluded.push({id, reason: ledger.refused || 'insufficient_qualified_dated_evidence'})
  }
  return { year, teams, pitchers, excluded, stories:publishedStories(await read(origin,'stories')) }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const inventory = await collect(process.argv[2] || 'https://baseballos-api.onrender.com')
  const output = process.argv[3]
  if (!output) throw new Error('Expected output file path')
  const temporary = output + '.' + process.pid + '.tmp'
  await writeFile(temporary, JSON.stringify(inventory) + '\n')
  await rename(temporary, output)
  console.log(inventory.teams.length, 'archives;', inventory.pitchers.length, 'pitchers;', inventory.excluded.length, 'withheld')
}
