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

import {metadataForLocation,metadataForVerifiedPitcher,metadataForVerifiedTeamHistory} from '../src/utils/publicRouteMetadata.js'
test('unverified numeric identity cannot declare its own canonical', () => {
  assert.equal(metadataForLocation('/pitcher/999999999').canonicalUrl,null)
  assert.equal(metadataForVerifiedPitcher('/pitcher/12',{id:13,mlb_id:10,full_name:'Wrong identity'}),null)
  assert.equal(metadataForVerifiedPitcher('/pitcher/12',{id:12,mlb_id:10,full_name:'Verified Name'}).canonicalUrl, origin+'/pitcher/12')
  assert.equal(metadataForVerifiedPitcher('/pitcher/12',{id:12,mlb_id:10,full_name:'Verified Name'}).title,'Verified Name Pitching Research | BaseballOS')
})
test('history requires represented team identity and supported season', () => {
  const payload={contract:'team_archive_v1',season:2026,team:{team_abbreviation:'SEA',team_name:'Seattle Mariners'}}
  assert.equal(metadataForVerifiedTeamHistory('/history/team/SEA','?view=games',payload).canonicalUrl,origin+'/history/team/SEA')
  assert.equal(metadataForVerifiedTeamHistory('/history/team/BOS','',payload),null)
  assert.equal(metadataForVerifiedTeamHistory('/history/team/SEA','?season=2025',payload),null)
  assert.match(metadataForLocation('/history/team/SEA','?season=2025').robots,/noindex/)
})
