/** Independent HTTP crawler. No user agent-specific rendering, no credentials.
 * Use --origin for a candidate host; canonical identity remains baseballos.app.
 * Exit nonzero unless sitemap URLs and negative controls satisfy the contract.
 */
import { pathToFileURL } from 'node:url'
import { PUBLIC_ORIGIN } from '../src/utils/publicRouteMetadata.js'

const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")
export function inspectHtml(html) {
  const canonical = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map(m => decode(m[1]))
  const title = decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '')
  const description = decode(html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)/i)?.[1] || '')
  const robots = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)/i)?.[1] || ''
  const socialUrl = decode(html.match(/<meta\s+property=["']og:url["']\s+content=["']([^"']*)/i)?.[1] || '')
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || ''
  const visible = body.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  return { title, description, canonical, robots, socialUrl, bodyTextLength: visible.length,
    anchors: [...body.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map(m => decode(m[1])),
    clientRedirect: /(?:window\.)?location\.(?:replace|assign)\s*\(/.test(body) }
}
export function checkPage(page, expected) {
  const findings = []
  if (page.status !== 200) findings.push('non-200')
  if (page.canonical.length !== 1 || page.canonical[0] !== expected) findings.push('canonical-mismatch')
  if (page.socialUrl !== expected) findings.push('social-url-mismatch')
  if (!page.title || !page.description) findings.push('missing-metadata')
  if (/noindex/i.test(page.robots + ' ' + page.headerRobots)) findings.push('noindex')
  if (page.bodyTextLength === 0) findings.push('empty-initial-html')
  if (!page.anchors.length) findings.push('no-initial-links')
  if (page.clientRedirect) findings.push('client-redirect')
  return findings
}
export function parseSitemap(xml) {
  if (!/<urlset\b/.test(xml)) throw new Error('Expected XML urlset')
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => decode(m[1]))
  if (!urls.length || new Set(urls).size !== urls.length) throw new Error('Empty or duplicate sitemap')
  for (const url of urls) if (new URL(url).origin !== PUBLIC_ORIGIN) throw new Error('Noncanonical origin: ' + url)
  return urls
}
async function read(origin, path) {
  const response = await fetch(new URL(path, origin), { redirect: 'manual', signal: AbortSignal.timeout(30000) })
  const html = await response.text()
  return { status: response.status, location: response.headers.get('location'), headerRobots: response.headers.get('x-robots-tag') || '', ...inspectHtml(html) }
}
export async function audit(origin = PUBLIC_ORIGIN) {
  const sitemapResponse = await fetch(new URL('/sitemap.xml', origin), {signal: AbortSignal.timeout(30000), redirect:'manual'})
  if (sitemapResponse.status !== 200) throw new Error('Sitemap HTTP ' + sitemapResponse.status)
  const urls = parseSitemap(await sitemapResponse.text())
  const pages = []
  // Deliberately bounded concurrency to avoid stressing the production reader.
  for (let i = 0; i < urls.length; i += 4) {
    pages.push(...await Promise.all(urls.slice(i,i+4).map(async url => {
      const parsed = new URL(url)
      const page = await read(origin, parsed.pathname + parsed.search)
      return {url, ...page, findings:checkPage(page,url)}
    })))
  }
  const controls = []
  for (const path of ['/pitcher/999999999','/team/ZZZ','/history/team/ZZZ','/seo-nonexistent-route']) {
    const page = await read(origin,path)
    controls.push({path,...page,findings:page.status === 404 || page.status === 410 ? [] : ['invalid-destination-not-404']})
  }
  return {origin, checkedAt:new Date().toISOString(), sitemapCount:urls.length, pages, controls,
    pass: [...pages,...controls].every(p => p.findings.length === 0)}
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const origin = process.argv[2] || PUBLIC_ORIGIN
  const result = await audit(origin)
  console.log(JSON.stringify(result,null,2))
  process.exitCode = result.pass ? 0 : 1
}
