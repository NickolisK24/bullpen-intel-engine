const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict')
const dep=name=>require(require.resolve(name,{paths:[process.cwd()]}))
const {chromium}=dep('playwright'),{AxeBuilder}=dep('@axe-core/playwright')
const [origin,dir]=process.argv.slice(2),live='https://baseballos.app'
async function verify(){
 await fs.mkdir(dir,{recursive:true})
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN})
 const report={origin,checked:new Date().toISOString(),layouts:[]}
 try{
 for(const width of [390,1440]){
  const ctx=await b.newContext({viewport:{width,height:width===390?844:1000},serviceWorkers:'block'})
  if(origin!==live){
   assert.ok(origin.endsWith('.vercel.app') && process.env.SEO_PREVIEW_COOKIE)
   await ctx.addCookies(process.env.SEO_PREVIEW_COOKIE.split('; ').map(pair=>{const i=pair.indexOf('=');return {name:pair.slice(0,i),value:pair.slice(i+1),url:origin,secure:true}}))
   await ctx.route(live+'/**',async route=>{const u=new URL(route.request().url());await route.fulfill({response:await ctx.request.get(origin+u.pathname+u.search)})})
  }
  const html=await ctx.request.get(origin+'/trust',{maxRedirects:0});assert.equal(html.status(),200)
  assert.match(await html.text(),/Historical coverage/)
  const page=await ctx.newPage();await page.goto(live+'/trust')
  for(const label of ['Offseason','Latest completed slate verified','Dated team editions available','Current bullpen availability is unavailable']){
   await page.getByText(label,{exact:true}).waitFor({timeout:45000})
  }
  assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),live+'/trust')
  assert.equal(await page.locator('article table').count(),2)
  const text=await page.locator('article').innerText()
  assert.doesNotMatch(text,/No data loaded|No completed MLB games are loaded yet|30-day threshold/i)
  assert.match(text,/October 28, 2026/);assert.match(text,/Rates withheld for both seasons/)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  const issues=(await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations
  await fs.writeFile(path.join(dir,'axe-'+width+'.json'),JSON.stringify(issues.map(i=>({id:i.id,impact:i.impact,nodes:i.nodes.map(x=>x.target)})),null,2))
  await page.screenshot({path:path.join(dir,'layout-'+width+'.png'),fullPage:true})
  await page.screenshot({path:path.join(dir,'viewport-'+width+'.png')})
  await page.locator('article table').first().screenshot({path:path.join(dir,'usage-'+width+'.png')})
  await fs.writeFile(path.join(dir,'text-'+width+'.txt'),text)
  const links=await page.locator('article a').evaluateAll(a=>a.map(e=>e.getAttribute('href')))
  for(const target of links.filter(l=>l.startsWith('/'))){const r=await ctx.request.get(origin+target);assert.equal(r.status(),200,target)}
  assert.ok(links.includes('mailto:baseballoshq@gmail.com'))
  assert.equal(issues.length,0,issues.map(x=>x.id).join(','))
  if(width===1440){
   let release
   const pending=new Promise(resolve=>{release=resolve})
   await ctx.route('**/api/bullpen/trust*',async route=>{await pending;await route.fulfill({status:503,contentType:'application/json',body:'{}'})})
   await ctx.route('**/api/bullpen/sync/status*',route=>route.fulfill({status:503,contentType:'application/json',body:'{}'}))
   await ctx.route('**/api/bullpen/teams/AZ/history/research*',route=>route.fulfill({status:503,contentType:'application/json',body:'{}'}))
   await ctx.route('https://statsapi.mlb.com/**',route=>route.abort())
   await page.reload({waitUntil:'domcontentloaded'})
   await page.getByText('Checking publication',{exact:true}).waitFor()
   release()
   for(const label of ['Publication service unavailable','System check unavailable','Calendar unconfirmed','Archive service unavailable · dated inventory below']){
    await page.getByText(label,{exact:true}).waitFor()
   }
   assert.ok(await page.getByRole('heading',{name:'Historical coverage'}).isVisible())
   assert.ok(await page.getByText(/Rates withheld for both seasons/).isVisible())
   report.browserFailureControls={loading:true,unavailableServices:4,retainedHistoricalInventory:true,retainedReview:true}
  }
  report.layouts.push({width,links,axeViolations:issues.length})
  await ctx.close()
 }
 report.pass=true
 }finally{await fs.writeFile(path.join(dir,'result.json'),JSON.stringify(report,null,2));await b.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1})
