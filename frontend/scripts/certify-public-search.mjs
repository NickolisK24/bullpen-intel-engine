import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { chromium } from 'playwright'
import { parse } from 'parse5'

// Independent of the route metadata, sitemap generator and middleware.
const [origin, report, inventoryFile] = process.argv.slice(2)
if (!origin || !report || !inventoryFile) throw new Error('Expected origin, JSON report path and independently collected inventory JSON')
const production = 'https://baseballos.app'
const inventory = JSON.parse(await readFile(inventoryFile,'utf8'))
const expected = new Map(['/','/dashboard','/bullpen','/search','/how-to-read','/methodology','/trust','/about','/media'].map(path => [path,null]))
if (inventory.stories) expected.set('/stories',null)
for (const team of inventory.teams) {
  const preview = await readFile(new URL('../public/team/' + team.abbr + '/index.html',import.meta.url),'utf8')
  if (/name="baseballos:representation" content="dated_team_read"/.test(preview))
    expected.set('/bullpen?view=board&team='+team.abbr,team.name)
  expected.set('/history/team/'+team.abbr,team.name)
}
for (const pitcher of inventory.pitchers) expected.set('/pitcher/'+pitcher.id,pitcher.name)

function extract(html) {
  const elements = []
  function walk(node) {
    if (node.tagName) elements.push({tag:node.tagName,attrs:Object.fromEntries(node.attrs.map(a => [a.name,a.value])),text:content(node)})
    for (const child of node.childNodes || []) walk(child)
  }
  function content(node) { return node.value || (node.childNodes || []).map(content).join(' ') }
  walk(parse(html))
  const select = (tag,attr,value) => elements.filter(el => el.tag === tag && (!attr || el.attrs[attr] === value))
  const meta = key => elements.find(el => el.tag === 'meta' && (el.attrs.name === key || el.attrs.property === key))?.attrs.content
  const canonical = select('link','rel','canonical').map(el => el.attrs.href)
  const links = select('a').map(el => el.attrs.href).filter(Boolean)
  return {canonical,links,title:select('title')[0]?.text,description:meta('description'),robots:meta('robots'),
    og:meta('og:url'),ogTitle:meta('og:title'),ogDescription:meta('og:description'),
    twitterTitle:meta('twitter:title'),twitterDescription:meta('twitter:description'),
    schema:select('script','type','application/ld+json').map(el => JSON.parse(el.text)),h1:select('h1').map(el => el.text)}
}
const protectedHeaders = process.env.SEO_PREVIEW_COOKIE ? {cookie:process.env.SEO_PREVIEW_COOKIE} : {}
if (Object.keys(protectedHeaders).length && !new URL(origin).hostname.endsWith('.vercel.app')) throw new Error('Unexpected preview host')
async function get(path) {
  const target = new URL(path,origin)
  if (target.origin !== new URL(origin).origin) throw new Error('Cross-origin certification request')
  for (let attempt=0; ; attempt++) {
    const response = await fetch(target,{redirect:'manual',headers:protectedHeaders,signal:AbortSignal.timeout(30000)})
    const location = response.headers.get('location')
    if (!Object.keys(protectedHeaders).length || response.status !== 302 || !location?.startsWith('https://vercel.com/sso-api') || attempt === 3)
      return response
    await response.body?.cancel()
    await new Promise(resolve => setTimeout(resolve,2000))
  }
}
const sitemap = await get('/sitemap.xml')
if (sitemap.status !== 200) throw new Error('Sitemap HTTP ' + sitemap.status)
const xml = await sitemap.text()
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replaceAll('&amp;','&'))
const actual = new Set(urls)
const findings = []
if (actual.size !== urls.length) findings.push('duplicate sitemap entries')
for (const path of expected.keys()) if (!actual.has(production+path)) findings.push('missing '+path)
for (const url of actual) if (!url.startsWith(production+'/') || !expected.has(url.slice(production.length))) findings.push('unexpected '+url)
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {})
const context = await browser.newContext()
if (process.env.SEO_PREVIEW_COOKIE) {
  await context.addCookies(process.env.SEO_PREVIEW_COOKIE.split('; ').map(pair => {
    const equals = pair.indexOf('=')
    return {name:pair.slice(0,equals),value:pair.slice(equals+1),url:origin,httpOnly:true,secure:true}
  }))
}
// The private reader deliberately allows the production UI origin. For protected
// builds, serve the actual staged bytes under that browser origin. Raw HTTP
// checks below still contact the unmodified deployment directly.
const browserOrigin = Object.keys(protectedHeaders).length ? production : origin
const assets = new Map()
await context.route('**/*', async route => {
  const req = route.request(), url = new URL(req.url())
  if (req.method() !== 'GET' && req.method() !== 'HEAD') return route.abort()
  if (url.origin !== browserOrigin || browserOrigin === origin) return route.continue()
  const key = url.pathname + url.search
  let response = assets.get(key)
  if (!response) {
    const remote = await get(key), headers = Object.fromEntries(remote.headers)
    for (const key of ['content-encoding','content-length','transfer-encoding','set-cookie']) delete headers[key]
    if (headers.location?.startsWith(origin)) headers.location = browserOrigin + headers.location.slice(origin.length)
    response = {status:remote.status,headers,body:Buffer.from(await remote.arrayBuffer())}
    if (remote.ok && url.pathname.startsWith('/assets/')) assets.set(key,response)
  }
  return route.fulfill(response)
})
const rows = [], controls = [], seenTitles = new Set(), seenDescriptions = new Set()
const graph = new Map()
try {
  for (const url of urls) {
    if (!url.startsWith(production+'/')) continue
    const path = url.slice(production.length), errors = [], record = {path,errors}
    const page = await context.newPage()
    try {
      const res = await get(path), html = await res.text(), head = extract(html)
      record.status = res.status
      record.bytes = Buffer.byteLength(html)
      record.sha256 = createHash('sha256').update(html).digest('hex')
      record.initial = {canonical:head.canonical, description:head.description, headings:head.h1, links:head.links.length, schema:head.schema}
      record.title = head.title
      record.robotsHeader = res.headers.get('x-robots-tag')
      const protectedPreview = new URL(origin).hostname.endsWith('.vercel.app') && record.robotsHeader === 'noindex'
      if (res.status !== 200 || res.headers.get('location') || /noindex/i.test(head.robots) ||
        (!protectedPreview && /noindex/i.test(record.robotsHeader))) errors.push('HTTP/indexability')
      if (head.canonical.length !== 1 || head.canonical[0] !== url || head.og !== url) errors.push('URL identity')
      if (!head.h1.length || !head.links.length) errors.push('missing heading/discovery links')
      if (expected.get(path) && !head.title.includes(expected.get(path))) errors.push('entity identity')
      if (!head.title || seenTitles.has(head.title) || !head.description || seenDescriptions.has(head.description)) errors.push('metadata missing/duplicate')
      seenTitles.add(head.title); seenDescriptions.add(head.description)
      if (head.title !== head.twitterTitle || head.title !== head.ogTitle || head.description !== head.twitterDescription ||
        head.description !== head.ogDescription) errors.push('social metadata')
      if (!head.schema.some(s => s.url === url && s.name === head.title && s['@type'] === 'WebPage')) errors.push('structured data')
      graph.set(url,head.links.map(href => new URL(href,url).href.split('#')[0]))
      await page.goto(new URL(path,browserOrigin).href,{waitUntil:'domcontentloaded',timeout:30000})
      await page.waitForFunction(() => Object.keys(document.querySelector('#root') || {}).some(key => key.startsWith('__reactContainer')) && document.querySelector('#root .app-shell'),{},{timeout:20000})
      await page.waitForTimeout(200)
      record.rendered = await page.evaluate(() => ({path:location.pathname+location.search,title:document.title,
        canonical:[...document.querySelectorAll('link[rel=canonical]')].map(el=>el.href),
        description:document.querySelector('meta[name=description]')?.content,
        og:document.querySelector('meta[property="og:url"]')?.content,
        socialTitle:document.querySelector('meta[property="og:title"]')?.content,
        socialDescription:document.querySelector('meta[property="og:description"]')?.content,
        twitterTitle:document.querySelector('meta[name="twitter:title"]')?.content,
        twitterDescription:document.querySelector('meta[name="twitter:description"]')?.content,
        schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(node=>JSON.parse(node.textContent)),robots:document.querySelector('meta[name=robots]')?.content}))
      const r = record.rendered
      if (r.socialTitle !== head.ogTitle || r.socialDescription !== head.ogDescription ||
        r.twitterTitle !== head.twitterTitle || r.twitterDescription !== head.twitterDescription) errors.push('rendered social metadata')
      if (!r.schema.some(schema=>schema.url===url && schema.name===head.title && schema['@type']==='WebPage'))
        errors.push('rendered structured data')
      if (r.path !== path || r.title !== head.title || r.description !== head.description || r.og !== url ||
        r.canonical.length !== 1 || r.canonical[0] !== url || /noindex/i.test(r.robots)) errors.push('rendered parity')
    } catch (error) { errors.push(String(error)) }
    await page.close()
    rows.push(record)
    if (rows.length % 25 === 0 || errors.length) console.log(rows.length,path,errors.join(', '))
  }
  const reachable = new Set(), queue = [production+'/']
  while (queue.length) {
    const url = queue.pop()
    if (reachable.has(url)) continue
    reachable.add(url)
    for (const link of graph.get(url) || []) if (actual.has(link) && !reachable.has(link)) queue.push(link)
  }
  for (const url of actual) if (!reachable.has(url)) findings.push('unreachable '+url)
  const cases = [
    ['/pitcher/999999999',404],['/pitcher/abc',404],['/pitcher/0',404],['/history/team/ZZZ',404],
    ['/history/team/SEA?season=2099',404],['/history/team/SEA?season=2026&season=2026',404],
    ['/team/SEA',308],['/signin',200,'noindex'],['/admin/product-intelligence',200,'noindex'],
    ...(!inventory.stories ? [['/stories',200,'noindex']] : []),
    ['/share/unknown-publication-control',404],['/pitcher/'+inventory.excluded[0].id,200,'noindex'],
    ['/bullpen?view=board&team=SEA&team=SEA',200,'noindex'],
  ]
  for (const [path,status,robots] of cases) {
    const res = await get(path), head = extract(await res.text())
    const header = res.headers.get('x-robots-tag')
    const previewDefault = new URL(origin).hostname.endsWith('.vercel.app') && header === 'noindex'
    const applicationNoindex = /noindex/i.test(head.robots || '') || (!previewDefault && /noindex/i.test(header || ''))
    const pass = res.status === status && (!robots || applicationNoindex)
    controls.push({path,status:res.status,location:res.headers.get('location'),metaRobots:head.robots,headerRobots:header,pass})
  }
} finally { await browser.close() }
const pass = !findings.length && rows.length === expected.size && rows.every(r=>!r.errors.length) && controls.every(c=>c.pass)
await writeFile(report,JSON.stringify({checkedAt:new Date().toISOString(),origin,pass,expected:expected.size,actual:actual.size,findings,controls,rows},null,2)+'\n')
process.exitCode = pass ? 0 : 1
