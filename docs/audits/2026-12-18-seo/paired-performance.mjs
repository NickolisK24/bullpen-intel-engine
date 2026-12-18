import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {writeFile} from 'node:fs/promises'
const require = createRequire(new URL('../../../frontend/package.json',import.meta.url))
const {chromium} = require('playwright')
const [stage,output] = process.argv.slice(2)
const site='https://baseballos.app', api='https://baseballos-api.onrender.com'
const paths={pitcher:'/pitcher/716?tab=workload&workThrough=2026-08-25', board:'/bullpen?view=board&team=SEA&source=share'}
const cache=new Map(),rows=[]
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{})
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function payload(url,variant) {
  const reader=url.origin===api
  const key=(reader?'reader':variant)+url.pathname+url.search
  if(!cache.has(key)) cache.set(key,(async()=>{
    const host=reader?api:variant==='candidate'?stage:site
    const response=await fetch(new URL(url.pathname+url.search,host),{redirect:'manual',headers:host===stage?{cookie:process.env.SEO_PREVIEW_COOKIE}: {}})
    const bytes=Buffer.from(await response.arrayBuffer())
    const expectedRefusal=reader && response.status===503 && url.pathname.endsWith('/board-v2/core') && JSON.parse(bytes).status==='snapshot_unavailable'
    if((response.status>=500 && !expectedRefusal) || (!reader && response.status!==200)) throw Error(key+' HTTP '+response.status)
    return {bytes,size:gzipSync(bytes).length,status:response.status,mime:response.headers.get('content-type')||'application/octet-stream',
      sha256:createHash('sha256').update(bytes).digest('hex')}
  })())
  return cache.get(key)
}
async function trial(variant,kind,width,pair) {
  const mobile=width===390, latency=mobile?75:25, rate=mobile?500:2500
  const ctx=await browser.newContext({viewport:{width,height:850},deviceScaleFactor:1,isMobile:mobile,serviceWorkers:'block'})
  const page=await ctx.newPage(), cdp=await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:mobile?4:1})
  await cdp.send('Performance.enable')
  const resources=[],errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url())
    if(req.method()!=='GET' || ![site,api].includes(url.origin)) return route.abort()
    try {
      const start=performance.now(),hit=cache.has((url.origin===api?'reader':variant)+url.pathname+url.search)
      const item=await payload(url,variant)
      await sleep(latency+item.size/rate)
      resources.push({path:url.pathname+url.search,api:url.origin===api,type:req.resourceType(),gzip:item.size,bytes:item.bytes.length,
        duration:performance.now()-start,hit,status:item.status,sha256:item.sha256})
      await route.fulfill({status:item.status,headers:{'content-type':item.mime,'access-control-allow-origin':site,'access-control-allow-credentials':'true'},body:item.bytes})
    } catch(e){errors.push(e.message);await route.abort().catch(()=>{})}
  })
  await page.addInitScript(({kind})=>{
    const lab=window.lab={cls:0}, seen=new Set()
    const mark=(key,node)=>{
      if(seen.has(key)||!node||!node.getBoundingClientRect().height)return
      seen.add(key);requestAnimationFrame(()=>{lab[key]=performance.now()})
    }
    const observe=()=>{
      const match=(s,needle)=>Array.from(document.querySelectorAll(s)).find(n=>n.textContent.includes(needle))
      mark('identity',kind==='pitcher'?match('h1','Fernando Cruz'):match('h2','Seattle Mariners pitching staff'))
      mark('evidence',kind==='pitcher'?match('dd','distinct pitching days'):match('p','Latest reviewed roster observation'))
      mark('research',kind==='pitcher'?match('p','2026-08-12 – 2026-08-25'):match('p','Latest reviewed roster observation'))
    }
    new MutationObserver(observe).observe(document,{childList:true,subtree:true})
    let last=0,first=0,sum=0
    new PerformanceObserver(l=>{for(const e of l.getEntries()){lab.lcp=e.startTime;lab.element=e.element?.textContent.trim().slice(0,100)}}).observe({type:'largest-contentful-paint',buffered:true})
    new PerformanceObserver(l=>{for(const e of l.getEntries()){if(e.hadRecentInput)continue
      if(!last||e.startTime-last>=1000||e.startTime-first>=5000){first=e.startTime;sum=0}
      last=e.startTime;sum+=e.value;lab.cls=Math.max(lab.cls,sum)}}).observe({type:'layout-shift',buffered:true})
    if(PerformanceObserver.supportedEntryTypes.includes('event')){
      new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)
        lab.eventTimingMs=Math.max(lab.eventTimingMs || 0,e.duration)
      }).observe({type:'event',buffered:true,durationThreshold:16})
    }
    document.addEventListener('click',e=>{const t=e.timeStamp;requestAnimationFrame(()=>requestAnimationFrame(()=>lab.clickPaint=performance.now()-t))},{once:true,capture:true})
  },{kind})
  try{
    await page.goto(site+paths[kind],{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.lab.evidence && window.lab.research && window.lab.identity,null,{timeout:20000})
    await page.waitForTimeout(600)
    const lab=await page.evaluate(kind=>{
      const match=kind==='pitcher'?'/716/workload?':'/136/organization'
      const response=performance.getEntriesByType('resource').find(r=>r.name.includes(match))
      if(!response?.responseEnd)throw Error('Missing critical reader timing')
      return {...window.lab,ttfb:performance.getEntriesByType('navigation')[0].responseStart,
        criticalApiStart:response.startTime,criticalApiEnd:response.responseEnd,renderAfterApi:window.lab.evidence-response.responseEnd}
    },kind)
    const metrics=(await cdp.send('Performance.getMetrics')).metrics
    const js=resources.filter(r=>r.type==='script'),apis=resources.filter(r=>r.api)
    const control=kind==='pitcher'?page.getByRole('tab',{name:'Game Log',exact:true}):page.locator('summary').filter({hasText:'Documented personnel moves'})
    await control.click()
    if(kind==='pitcher')await page.getByRole('tab',{name:'Game Log',selected:true}).waitFor()
    else if(!await control.evaluate(el=>el.parentElement.open))throw Error('Personnel disclosure failed')
    await page.waitForFunction(()=>window.lab.clickPaint)
    await page.waitForTimeout(100)
    const interaction=await page.evaluate(()=>({clickPaint:window.lab.clickPaint,eventTimingMs:window.lab.eventTimingMs??null}))
    if(errors.length||pair&&resources.some(r=>!r.hit))throw Error(JSON.stringify({errors,cold:resources.filter(r=>!r.hit).map(r=>r.path)}))
    return {pair,variant,kind,width,...lab,...interaction,
      scriptMs:1000*metrics.find(m=>m.name==='ScriptDuration').value,layoutMs:1000*metrics.find(m=>m.name==='LayoutDuration').value,
      jsGzipBytes:js.reduce((s,r)=>s+r.gzip,0),jsBytes:js.reduce((s,r)=>s+r.bytes,0),apiRequests:apis.length,
      apiMaxMs:Math.max(0,...apis.map(r=>r.duration)),resources}
  }finally{await ctx.close()}
}
try{
 for(let pair=0;pair<=7;pair++)for(const width of [390,1440])for(const kind of Object.keys(paths))
  for(const variant of pair%2?['candidate','incumbent']:['incumbent','candidate']){
   const row=await trial(variant,kind,width,pair)
   if(pair){rows.push(row);await writeFile(output,JSON.stringify({browser:browser.version(),rows},null,2)+'\n')}
  }
}finally{await browser.close()}
