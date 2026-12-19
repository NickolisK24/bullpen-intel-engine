const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const fromFrontend = name => require(require.resolve(name,{paths:[process.cwd()]}))
const {chromium} = fromFrontend('playwright')
const {AxeBuilder} = fromFrontend('@axe-core/playwright')
const [origin,dir] = process.argv.slice(2)
const canonical = 'https://baseballos.app/media'
const files = [
  ['baseballos-media-kit','a69350057dfd8c26feb25d26aa1ac3bbdf919ae6bfb5eb8c35e81856a5ce973d',1557517],
  ['baseballos-one-pager','6db0fc2501c2b4eff783c06011f6ab8efa30be995875a639cfdd440ba125cc7b',626915]
]
const hash = b => crypto.createHash('sha256').update(b).digest('hex')
async function main(){
 await fs.mkdir(dir,{recursive:true})
 const browser=await chromium.launch({executablePath:process.env.MEDIA_CHROME})
 const report={origin,checkedAt:new Date().toISOString(),layouts:[],files:[]}
 try{
  for(const width of [390,1440]){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:1000},serviceWorkers:'block'})
   if(process.env.SEO_PREVIEW_COOKIE){
    assert.ok(origin.endsWith('.vercel.app'))
    await ctx.addCookies(process.env.SEO_PREVIEW_COOKIE.split('; ').map(kv=>{
      const i=kv.indexOf('=');return {url:origin,name:kv.slice(0,i),value:kv.slice(i+1),secure:true}
    }))
   }
   const res=await ctx.request.get(origin+'/media',{maxRedirects:0})
   assert.equal(res.status(),200)
   if(origin==='https://baseballos.app')assert.doesNotMatch(res.headers()['x-robots-tag']||'',/noindex/i)
   const html=await res.text()
   assert.match(html,/<h1[^>]*>Media &amp; Press<\/h1>/)
   assert.ok(html.includes('href="/media"'))
   const slash=await ctx.request.get(origin+'/media/',{maxRedirects:0});assert.equal(slash.status(),308)
   assert.equal(new URL(slash.headers().location,origin).pathname,'/media')
   const page=await ctx.newPage()
   await page.goto(origin+'/media',{waitUntil:'networkidle'})
   await page.getByRole('heading',{name:'Media & Press',level:1}).waitFor()
   assert.equal(await page.locator('link[rel=canonical]').count(),1)
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),canonical)
   assert.equal(await page.title(),'Media & Press | BaseballOS')
   assert.equal(await page.locator('footer a[href="/media"]').count(),1)
   for(const href of ['mailto:baseballoshq@gmail.com','https://x.com/baseballoshq','https://instagram.com/baseballoshq']){
    assert.equal(await page.locator('main a:not(footer a)').evaluateAll((a,href)=>a.filter(n=>n.getAttribute('href')===href).length,href),1)
   }
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)
   assert.equal(overflow,false)
   const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   await fs.writeFile(path.join(dir,'axe-'+width+'.json'),JSON.stringify(violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),null,2))
   await page.screenshot({path:path.join(dir,'layout-'+width+'.png'),fullPage:true})
   const keyboard=[]
   const links=page.locator('main a:not(footer a)')
   await links.first().focus()
   for(let i=0;i<await links.count();i++){
    assert.ok(await links.nth(i).evaluate(e=>e===document.activeElement))
    keyboard.push(await links.nth(i).getAttribute('href'))
    await page.keyboard.press('Tab')
   }
   assert.equal(keyboard.length,7)
   for(const [slug,digest,size] of files){
    const relative='/media/'+slug+'.pdf', file=await ctx.request.get(origin+relative,{maxRedirects:0})
    const bytes=await file.body()
    assert.equal(file.status(),200);assert.match(file.headers()['content-type'],/^application\/pdf\b/)
    assert.equal(file.headers()['x-robots-tag'],'noindex, follow');assert.equal(file.headers()['x-content-type-options'],'nosniff');assert.doesNotMatch(file.headers()['content-disposition']||'',/attachment/i)
    assert.equal(bytes.length,size);assert.equal(hash(bytes),digest)
    const downloadEvent=page.waitForEvent('download')
    await page.locator('main a[download][href="'+relative+'"]').click()
    const download=await downloadEvent
    assert.equal(download.suggestedFilename(),slug+'.pdf')
    assert.equal(hash(await fs.readFile(await download.path())),digest)
    const viewer=await ctx.newPage()
    await viewer.goto(origin+'/media',{waitUntil:'domcontentloaded'})
    const open=viewer.locator('main a:not([download])[href="'+relative+'"]')
    const pdfResponse=viewer.waitForResponse(r=>r.url()===origin+relative && r.status()===200)
    const nativeViewer=viewer.waitForEvent('framenavigated',{predicate:f=>f.url().startsWith('chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/'),timeout:20000})
    await open.click();await pdfResponse
    await viewer.waitForURL(origin+relative)
    const frame=await nativeViewer
    await frame.locator('pdf-viewer').waitFor({state:'attached'})
    await frame.locator('#pagelength').filter({hasText:slug==='baseballos-media-kit'?/^5$/:/^1$/}).waitFor({state:'attached',timeout:20000})
    await viewer.close()
    if(width===390){
     await fs.writeFile(path.join(dir,slug+'.pdf'),bytes)
     report.files.push({path:relative,status:file.status(),contentType:file.headers()['content-type'],robots:file.headers()['x-robots-tag'],sha256:digest,bytes:size})
    }
   }
   report.layouts.push({width,overflow,keyboardLinks:keyboard.length,axeViolations:violations.length,downloadsVerified:2,pdfViewerVerified:2})
   await ctx.close()
   assert.equal(violations.length,0,JSON.stringify(violations.map(x=>x.id)))
  }
  report.pass=true
 }finally{await fs.writeFile(path.join(dir,'media.json'),JSON.stringify(report,null,2));await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
