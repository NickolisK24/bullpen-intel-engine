import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { inspectHtml } from './audit-public-seo.mjs'

const [stageReport, output] = process.argv.slice(2)
if (!output) throw new Error('Expected staged certification report and output path')
const stage = JSON.parse(await readFile(stageReport,'utf8'))
const production = 'https://baseballos.app'
const rows = new Array(stage.rows.length)
let index = 0
async function worker() {
  while (index < rows.length) {
    const i = index++
    const after = stage.rows[i]
    const target = new URL(after.path,production)
    if (target.origin !== production) throw new Error('Unexpected origin')
    const response = await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(30000)})
    const bytes = Buffer.from(await response.arrayBuffer())
    const html = inspectHtml(bytes.toString('utf8'))
    rows[i] = {path:after.path,incumbent:{
      status:response.status, location:response.headers.get('location'),bytes:bytes.length,
      sha256:createHash('sha256').update(bytes).digest('hex'), title:html.title,
      description:html.description, canonical:html.canonical, anchors:html.anchors.length, bodyTextLength:html.bodyTextLength,
      socialUrl:html.socialUrl, robotsHeader:response.headers.get('x-robots-tag'),
      clientRedirect:html.clientRedirect,
    }, candidate:{status:after.status,bytes:after.bytes,sha256:after.sha256,title:after.title}}
  }
}
await Promise.all(Array.from({length:3},worker))
await writeFile(output,JSON.stringify({observedAt:new Date().toISOString(),production,candidate:stage.origin,rows},null,2)+'\n')
