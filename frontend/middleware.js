import { next, rewrite } from '@vercel/edge'
import { searchIdentity, archiveSeasonSupported, duplicateParameters } from './src/utils/searchIdentity.js'

const hidden = { 'X-Robots-Tag': 'noindex, follow', 'Cache-Control': 'private, no-store' }
export function errorPage(status) {
  const message = status === 503 ? 'Research temporarily unavailable' : 'Research destination not found'
  return new Response('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>' +
    message + ' | BaseballOS</title><main><h1>' + message + '</h1><a href="/search">Search BaseballOS</a></main></html>',
    { status, headers: { ...hidden, 'Content-Type': 'text/html; charset=utf-8', ...(status === 503 ? { 'Retry-After': '60' } : {}) } })
}

export async function researchRequest(request, read = fetch) {
  const url = new URL(request.url)
  const { pathname, searchParams } = url
  if (pathname.endsWith('/')) return next()
  if (pathname.startsWith('/team/')) {
    const abbr = pathname.slice(6)
    if (!searchIdentity('/bullpen','view=board&team=' + encodeURIComponent(abbr)) || !/^[A-Z]+$/.test(abbr)) return next()
    url.pathname = '/bullpen'
    searchParams.set('view','board')
    searchParams.set('team',abbr)
    if (!searchParams.has('source')) searchParams.set('source','share')
    return Response.redirect(url,308)
  }
  if (pathname.startsWith('/history/team/') && !archiveSeasonSupported(searchParams)) return errorPage(404)
  const entity = searchIdentity(pathname,url.search)
  if (entity) {
    const internal = new URL('/search-entry/' + entity.file + '.html', url)
    return rewrite(internal, duplicateParameters(searchParams) ? {headers:hidden} : {})
  }
  if (!pathname.startsWith('/pitcher/')) return next()
  const id = pathname.slice(9)
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) return errorPage(404)
  try {
    const upstream = await read(new URL('/api/bullpen/fatigue/' + id, process.env.VITE_API_BASE_URL || 'https://baseballos-api.onrender.com'), {
      redirect: 'error', signal: AbortSignal.timeout(8000),
    })
    if (upstream.status === 404) return errorPage(404)
    if (!upstream.ok) return errorPage(503)
    const row = (await upstream.json()).pitcher
    if (String(row?.id) !== id || !row.full_name || !(row.mlb_id > 0)) return errorPage(503)
    return next({headers:hidden})
  } catch { return errorPage(503) }
}

export default function middleware(request) { return researchRequest(request) }
export const config = { matcher: ['/pitcher/:id', '/history/team/:abbr', '/team/:abbr', '/bullpen'] }
