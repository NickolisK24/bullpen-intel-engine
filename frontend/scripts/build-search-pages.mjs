import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parse } from 'parse5'
import { PUBLIC_ORIGIN, ROUTE_ENTRY_METADATA } from '../src/utils/publicRouteMetadata.js'
import { renderRouteEntryHtml } from './generate-route-entry-pages.mjs'
import { searchIdentity } from '../src/utils/searchIdentity.js'

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
function tags(node, result = []) {
  if (node.tagName === 'meta' || node.tagName === 'link') result.push(Object.fromEntries(node.attrs.map(a => [a.name,a.value])))
  for (const child of node.childNodes || []) tags(child,result)
  return result
}

export async function compactRegistry(root, inventory) {
  const teams = []
  for (const {abbr,id,name} of inventory.teams) {
    const meta = tags(parse(await readFile(resolve(root,'public/team',abbr,'index.html'),'utf8')))
    const read = key => meta.find(tag => tag.name === 'baseballos:' + key)?.content
    let board = null
    if (read('representation') === 'dated_team_read') {
      if (!read('snapshot-id') || !read('data-through') || !read('generated-at') || !read('authority-contract') ||
        meta.find(tag => tag.rel === 'canonical')?.href !== PUBLIC_ORIGIN + '/team/' + abbr) throw new Error('Missing team receipt ' + abbr)
      board = { title: meta.find(tag => tag.property === 'og:title')?.content, description: meta.find(tag => tag.name === 'description')?.content }
      if (!board.title?.includes(name) || !board.description) throw new Error('Team publication mismatch ' + abbr)
      board.description = name + ' — ' + board.description
    } else if (read('representation') !== 'withheld') throw new Error('Unknown representation ' + abbr)
    teams.push({id,abbr,name,board})
  }
  return {stories:inventory.stories || null,teams,pitchers:inventory.pitchers.map(({id,name}) => [id,name]),
    withheld:inventory.excluded.filter(row=>row.reason==='insufficient_qualified_dated_evidence').map(row=>row.id)}
}

export function sitemapXml(registry) {
  const paths = ['/', ...ROUTE_ENTRY_METADATA.filter(e => e.canonical === e.path && (e.key === 'stories' ? registry.stories : !e.robots)).map(e => e.path)]
  for (const team of registry.teams) {
    if (team.board) paths.push('/bullpen?view=board&team=' + team.abbr)
    paths.push('/history/team/' + team.abbr)
  }
  for (const [id] of registry.pitchers) paths.push('/pitcher/' + id)
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map(path => '  <url><loc>' + escape(PUBLIC_ORIGIN + path) + '</loc></url>').join('\n') + '\n</urlset>\n'
}

export async function buildSearchPages(root, output, render) {
  const inventory = JSON.parse(await readFile(resolve(root,'research/search-inventory.json'),'utf8'))
  const registry = await compactRegistry(root, inventory)
  const frozen = JSON.parse(await readFile(resolve(root,'src/generated/search-identities.json'),'utf8'))
  if (JSON.stringify(registry) !== JSON.stringify(frozen)) throw new Error('Search registry differs from qualified inventory; refresh it before building')
  const template = await readFile(resolve(output,'route-entry/pitcher.html'),'utf8')
  const assets = template.match(/<(?:script type="module"[^>]*><\/script>|link rel="stylesheet"[^>]*href="\/assets\/[^>]+>)/g)
  if (!assets?.some(tag => tag.startsWith('<script'))) throw new Error('Missing Vite application boot assets')
  const urls = ['/', ...ROUTE_ENTRY_METADATA.filter(e => e.canonical === e.path && (e.key === 'stories' ? registry.stories : !e.robots)).map(e => e.path)]
  const save = async (path, groups) => {
    const url = new URL(path,PUBLIC_ORIGIN)
    const entry = searchIdentity(url.pathname,url.search)
    if (!entry || entry.path !== path) throw new Error('Unqualified destination ' + path)
    const schema = JSON.stringify({'@context':'https://schema.org','@type':'WebPage',url:url.href,name:entry.title}).replaceAll('<','\\u003c')
    const data = {file:entry.file,groups}
    const serialized = JSON.stringify(data).replaceAll('<','\\u003c')
    const html = renderRouteEntryHtml({...entry,canonical:path})
      .replace('<div id="root"></div>', () => '<div id="root">' + render(path,data) + '</div>')
      .replace('<script type="module" src="/src/main.jsx"></script>', '')
      .replace('</head>', () => '<script data-route-schema type="application/ld+json">' + schema + '</script>' +
        '<script type="application/json" id="published-research-data">' + serialized + '</script>' + assets.join('\n') + '</head>')
    await writeFile(resolve(output,'search-entry',entry.file + '.html'),html)
    await writeFile(resolve(output,'search-entry',entry.file + '.json'),serialized)
    urls.push(path)
  }
  await mkdir(resolve(output,'search-entry'),{recursive:true})
  for (const team of inventory.teams) {
    const path = '/history/team/' + team.abbr
    const board = '/bullpen?view=board&team=' + team.abbr
    const published = registry.teams.find(row => row.abbr === team.abbr).board
    if (published) await save(board,[{heading:'Historical publications',rows:[{href:path,label:team.name + ' dated team history'}]}])
    const groups = [{heading:team.verified + ' verified publication dates in ' + inventory.year + ', ' + team.gaps + ' gaps',
      rows:team.editions.map(row => ({href:row.href,label:'Edition for ' + row.date,note:row.historical_notice}))}]
    if (published) groups.push({heading:'Team Board',rows:[{href:board,label:team.name + ' Team Board'}]})
    const players = inventory.pitchers.filter(p => p.appearances.some(a => a.club === team.abbr))
    if (players.length) groups.push({heading:'Pitchers with dated relief appearances',
      rows:players.map(p => ({href:'/pitcher/' + p.id,label:p.name}))})
    await save(path,groups)
  }
  for (const person of inventory.pitchers) {
    const dates = person.appearances.map(row => ({href:'https://www.mlb.com/gameday/' + row.game,
      label:row.club + ' · final game, ' + row.date}))
    const clubs = [...new Set(person.appearances.map(row => row.club))]
    await save('/pitcher/' + person.id,[{heading:'Recorded relief appearances',rows:dates},
      {heading:'Related team archives',rows:clubs.map(abbr => ({href:'/history/team/' + abbr,label:abbr + ' history'}))}])
  }
  if (new Set(urls).size !== urls.length) throw new Error('Duplicate canonical destination')
  const xml = sitemapXml(registry)
  if (urls.length !== xml.split('<loc>').length - 1) throw new Error('Sitemap and rendered population diverged')
  await writeFile(resolve(output,'sitemap.xml'), xml)
}
