import test from 'node:test'
import assert from 'node:assert/strict'
import {checkPage,inspectHtml,parseSitemap} from '../scripts/audit-public-seo.mjs'
const origin='https://baseballos.app'
test('crawler reproduces empty app shell and absent canonical', () => {
  const raw = '<title>MLB Reliever Detail</title><body><div id="root"></div><script src="/main.js"></script></body>'
  const page = {status:200, ...inspectHtml(raw)}
  assert.ok(checkPage(page,origin+'/pitcher/716').includes('empty-initial-html'))
  assert.ok(checkPage(page,origin+'/pitcher/716').includes('canonical-mismatch'))
})
test('crawler flags a self-canonical team preview that redirects clients', () => {
  const url=origin+'/team/SEA'
  const page={status:200,...inspectHtml(`<title>Seattle Mariners</title><meta name="description" content="History"><link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><body><h1>Seattle Mariners</h1><a href="/bullpen">Board</a><script>window.location.replace("/bullpen")</script></body>`)}
  assert.deepEqual(checkPage(page,url),['client-redirect'])
})
test('valid initial page passes crawler checks; sitemap rejects duplicates and foreign origins', () => {
  const url=origin+'/pitcher/716'
  const page={status:200,...inspectHtml(`<title>Reliever profile</title><meta name="description" content="Recorded workload"><link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><body><h1>Recorded workload</h1><a href="/team/SEA">Team board</a></body>`)}
  assert.deepEqual(checkPage(page,url),[])
  assert.throws(()=>parseSitemap('<urlset><loc>'+url+'</loc><loc>'+url+'</loc></urlset>'))
  assert.throws(()=>parseSitemap('<urlset><loc>https://example.com/</loc></urlset>'))
})

import {metadataForLocation} from '../src/utils/publicRouteMetadata.js'
import {qualifyPitcher} from '../scripts/collect-search-inventory.mjs'
import {researchRequest} from '../middleware.js'

test('thin, unknown and temporarily unavailable identities stay distinct at HTTP entry', async () => {
  const request = new Request(origin + '/pitcher/999999999')
  assert.equal(metadataForLocation('/pitcher/999999999').canonicalUrl,null)
  for (const [status,expected] of [[404,404],[429,503],[500,503]]) {
    const result = await researchRequest(request,async () => status===404 ? Response.json({error:'pitcher_not_found'},{status}) : new Response('',{status}))
    assert.equal(result.status,expected)
    assert.match(result.headers.get('x-robots-tag'),/noindex/)
  }
  assert.equal((await researchRequest(request,async () => new Response('Route unavailable',{status:404}))).status,503)
  const thin = await researchRequest(request,async () => Response.json({contract:'recorded_appearances_v1',pitcher:{id:999999999,mlb_id:42}}))
  assert.match(thin.headers.get('x-robots-tag'),/noindex/)
  assert.equal(thin.status,200)
  const retained = await researchRequest(new Request(origin+'/pitcher/42'),() => assert.fail('unnecessary identity lookup'))
  assert.equal(retained.status,200)
  assert.match(retained.headers.get('x-robots-tag'),/noindex/)
})
test('archive season controls respect the historical games workflow', async () => {
  for (const query of ['season=2099','season=2026&season=2026','season=2025&view=editions']) {
    assert.equal((await researchRequest(new Request(origin+'/history/team/SEA?'+query))).status,404)
  }
  const previous = await researchRequest(new Request(origin+'/history/team/SEA?season=2025'))
  assert.equal(previous.status,200)
  assert.match(previous.headers.get('x-robots-tag'),/noindex/)
  const meta = metadataForLocation('/history/team/SEA','?view=games&season=2025')
  assert.equal(meta.canonicalUrl,null)
  assert.doesNotMatch(meta.description,/2026/)
})
test('pitcher evidence requires multiple resolved and verified relief dates', () => {
  const person = {id:12,name:'Example'}, clubs = new Map([[100,'SEA']])
  const row = {pitcher_id:12,role:'relief',attribution:'resolved',finality:'final',processing_confirmed:true,
    game_date:'2026-08-01',source_revision:'a'.repeat(64),game_pk:1,team_id:100}
  const ledger = {contract:'recorded_appearances_v1',pitcher:{id:12,mlb_id:20},filters:{season:2026,scope:'relief'},appearances:[row]}
  assert.equal(qualifyPitcher(person,ledger,clubs),null)
  assert.equal(qualifyPitcher(person,{refused:'official_source_refused'},clubs),null)
  assert.equal(qualifyPitcher(person,{...ledger,appearances:[row,{...row,game_date:'2026-08-02',game_pk:2}]},clubs).id,12)
  assert.throws(()=>qualifyPitcher({id:13},ledger,clubs),/mismatch/)
})
