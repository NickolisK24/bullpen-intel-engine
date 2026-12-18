import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { buildSearchPages } from './build-search-pages.mjs'
import react from '@vitejs/plugin-react'
import { PUBLIC_ORIGIN, ROUTE_ENTRY_METADATA, ROOT_TITLE, ROOT_DESCRIPTION } from '../src/utils/publicRouteMetadata.js'

export async function prerenderPublic(root, output) {
  const server = await createServer({
    root, configFile: false, ssr: { resolve: { externalConditions: ["node", "module-sync"] } }, plugins: [react()], appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
  })
  try {
    const { render } = await server.ssrLoadModule('/scripts/render-public-layout.jsx')
    const entries = [
      { key: 'index', path: '/', title: ROOT_TITLE, description: ROOT_DESCRIPTION, canonical: '/' },
      ...ROUTE_ENTRY_METADATA.filter(entry => entry.canonical || entry.key === 'bullpen'),
    ]
    for (const entry of entries) {
      const file = resolve(output, entry.path === '/' ? 'index.html' : 'route-entry/' + entry.key + '.html')
      const html = await readFile(file, 'utf8')
      const body = render(entry.path)
      if (!body.includes('id="main-content"') || !body.includes('href=')) {
        throw new Error('Incomplete application layout at ' + entry.path)
      }
      const schema = entry.canonical && { '@context': 'https://schema.org', '@type': 'WebPage',
        name: entry.title, url: PUBLIC_ORIGIN + entry.canonical }
      const structured = schema ? '<script type="application/ld+json" data-route-schema>' +
        JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>' : ''
      await writeFile(file, html.replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
        .replace('</head>', () => structured + '</head>'))
    }
    await buildSearchPages(root,output,render)
  } finally {
    await server.close()
  }
}
