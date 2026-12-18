import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const [host,output] = process.argv.slice(2)
const site = 'https://baseballos.app'
if (!host || !output) throw new Error('Expected deployment origin and results file')
if (host !== site && !new URL(host).hostname.endsWith('.vercel.app')) throw new Error('Unexpected deployment origin')
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {})
const results = []
try {
  for (let repetition=1; repetition<=3; repetition++) {
    for (const width of [390,1440]) {
      for (const path of ['/team/SEA','/pitcher/716?tab=workload&workThrough=2026-08-25','/history/team/SEA','/methodology']) {
        const context = await browser.newContext({viewport:{width,height:850},isMobile:width===390})
        const page = await context.newPage()
        const errors = []
        page.on('pageerror',e=>errors.push(e.message))
        await page.route('**/*',async route => {
          const req=route.request(), url=new URL(req.url())
          if (req.method() !== 'GET' && req.method() !== 'HEAD') return route.abort()
          if (url.origin !== site) return route.continue()
          const response=await fetch(new URL(url.pathname+url.search,host),{redirect:'manual',
            headers:host===site?{}:{cookie:process.env.SEO_PREVIEW_COOKIE}})
          const headers=Object.fromEntries(response.headers)
          for (const key of ['content-encoding','content-length','transfer-encoding','set-cookie']) delete headers[key]
          if (headers.location?.startsWith(host)) headers.location=site+headers.location.slice(host.length)
          await route.fulfill({status:response.status,headers,body:Buffer.from(await response.arrayBuffer())})
        })
        await page.addInitScript(() => {
          window.lab={lcp:null,cls:0}
          const observeReady = () => {
            if (!window.lab.identityPaint && document.querySelector('h1')?.textContent.trim()==='Fernando Cruz' &&
              document.querySelector('h1').getBoundingClientRect().height>1) {
              requestAnimationFrame(()=>{window.lab.identityPaint ??= performance.now()})
            }
            if (!window.lab.profileReady && document.querySelector('[role="tab"][aria-selected="true"]')) {
              requestAnimationFrame(()=>{window.lab.profileReady ??= performance.now()})
            }
          }
          new MutationObserver(observeReady).observe(document,{childList:true,subtree:true})
          let first=0,last=0,total=0
          new PerformanceObserver(list => {
            for (const e of list.getEntries()) {
              window.lab.lcp=e.startTime
              window.lab.lcpElement=e.element?.tagName
              window.lab.lcpText=e.element?.textContent?.trim().slice(0,100)
            }
          }).observe({type:'largest-contentful-paint',buffered:true})
          new PerformanceObserver(list=>{
            for(const e of list.getEntries()) {
              if(e.hadRecentInput) continue
              if (!last || e.startTime-last>=1000 || e.startTime-first>=5000) {first=e.startTime;total=0}
              total+=e.value;last=e.startTime;window.lab.cls=Math.max(window.lab.cls,total)
            }
          }).observe({type:'layout-shift',buffered:true})
        })
        const row={repetition,width,path,errors}
        try {
          let landing = site + path
          if (path.startsWith('/team/') && host !== site && !process.env.SEO_INCUMBENT) {
            const handoff = await fetch(new URL(path,host),{redirect:'manual',headers:{cookie:process.env.SEO_PREVIEW_COOKIE}})
            if (handoff.status !== 308) throw new Error('Team handoff HTTP ' + handoff.status)
            const next = new URL(handoff.headers.get('location'),host)
            if (next.origin !== host || next.pathname !== '/bullpen' || next.searchParams.get('source') !== 'share')
              throw new Error('Lost team attribution at handoff')
            landing = site + next.pathname + next.search
          }
          await page.goto(landing,{waitUntil:'domcontentloaded'})
          await page.waitForTimeout(4500)
          Object.assign(row,await page.evaluate(()=>({path:location.pathname+location.search,title:document.title,
            h1:document.querySelector('h1')?.innerText,alert:document.querySelector('[role=alert]')?.innerText,
            ttfb:performance.getEntriesByType('navigation')[0].responseStart,
            overflow:document.documentElement.scrollWidth>innerWidth,...window.lab})))
          row.entry=path
          if (path.includes('/pitcher/')) {
            const active=page.getByRole('tab',{selected:true})
            row.selectedTab=await active.textContent({timeout:8000})
            await page.getByRole('tab',{name:'Game Log',exact:true}).click()
            await page.getByRole('tab',{name:'Game Log',selected:true}).waitFor({timeout:8000})
            row.afterTab='Game Log'
          }
          if (path.includes('/history/')) {
            row.publicationLinks=await page.locator('a[href^="/share/"]').count()
          }
        } catch(e) {errors.push(e.message.split('\n')[0])}
        results.push(row)
        await context.close()
        await writeFile(output,JSON.stringify(results,null,2)+'\n')
      }
    }
  }
} finally { await browser.close() }
