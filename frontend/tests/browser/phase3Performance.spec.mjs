import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const fixture = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const performance = fixture('./phase3-fixtures/isolated-1434-2024-regular-performance.json')
const contact = fixture('./phase3-fixtures/isolated-1434-2024-regular-contact_profile.json')
const { shell } = fixture('./pp04-fixtures/example-1434.json')
const { catalog } = fixture('./pp05-fixtures/chavez-2024.json')

for (const width of [1440,390]) {
  test('historical opponent performance and on-demand contact profile at '+width, async ({ page }) => {
    await page.setViewportSize({width,height:width===390?844:980})
    const calls = []
    await page.route('**/api/**', route => {
      const url = new URL(route.request().url())
      const name = url.pathname.split('/').at(-1)
      calls.push(name)
      if (name === 'arsenal') expect(url.searchParams.get('section')).toBe('contact_profile')
      return route.fulfill({json:({performance,arsenal:contact,'appearance-filters':catalog})[name] ?? shell})
    })
    await page.goto('/pitcher/1434?perfSeason=2024&perfCompetition=regular&perfMetric=avg&perfSplit=competition')
    await page.getByRole('tab',{name:'Performance'}).click()
    const table = page.getByRole('table',{name:'Opponent performance',exact:true})
    await expect(table.getByRole('row',{name:/Opponent OPS/})).toContainText('0.732')
    expect(calls.filter(k=>k==='arsenal')).toHaveLength(0)
    await page.getByText('Hits and total bases',{exact:true}).click()
    await expect(page.getByRole('table',{name:'Hits allowed by type'})).toContainText('103')
    await page.getByText('Hits and total bases',{exact:true}).click()
    await page.getByText('Batted-ball profile',{exact:true}).click()
    await expect(page.getByRole('table',{name:'Contact measurements'})).toContainText('Ground balls')
    expect(calls.filter(k=>k==='arsenal')).toHaveLength(1)
    const outside = await page.evaluate(() => [...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth && !e.closest('.overflow-x-auto')).map(e=>[e.tagName,e.className,e.getBoundingClientRect().width]).slice(0,20))
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),JSON.stringify(outside)).toBe(true)
    if(process.env.PHASE3_SHOTS){
      await page.getByRole('heading',{name:'Opponent performance'}).evaluate(e=>e.scrollIntoView({block:'start'}))
      await page.screenshot({path:join(process.env.PHASE3_SHOTS,width===390?'mobile.png':'desktop.png')})
    }
  })
}

const boyd = fixture('./phase3-fixtures/boyd-terminal.json')
for (const width of [1440,390]) {
  test('credited final pitches and classified contact at '+width, async ({ page }) => {
    await page.setViewportSize({width,height:900})
    let contactReads = 0
    await page.route('**/api/**', route => {
      const url = new URL(route.request().url())
      const key = url.pathname.split('/').at(-1)
      if (key === 'arsenal') {
        expect(url.searchParams.get('section')).toBe('contact_profile')
        contactReads++
      }
      return route.fulfill({json:boyd[key] ?? boyd.shell})
    })
    await page.goto('/pitcher/124?perfSeason=2024&perfCompetition=postseason&perfThrough=2024-10-12&perfFrom=2024-10-12')
    await page.getByRole('tab',{name:'Performance'}).click()
    expect(contactReads).toBe(0)
    await page.getByText('Batted-ball profile',{exact:true}).click()
    await expect(page.getByRole('row',{name:/Barrels/})).toContainText('0 / 2 classified')
    await page.getByText('Terminating-pitch situations',{exact:true}).click()
    await page.getByLabel('Group outcomes by').selectOption('count')
    await expect(page.getByRole('table',{name:'Terminating-pitch outcomes'}).getByRole('row',{name:/0-2/})).toContainText('3')
    if (process.env.PHASE3_CONTACT_SHOTS) {
      await page.getByRole('table',{name:'Contact measurements'}).scrollIntoViewIfNeeded()
      await page.getByRole('table',{name:'Terminating-pitch outcomes'}).scrollIntoViewIfNeeded()
      await page.screenshot({path:join(process.env.PHASE3_CONTACT_SHOTS,width+'-boyd.png')})
    }
    expect(contactReads).toBe(1)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

for (const width of [1440, 390]) {
  test('independently calibrated regular-season FIP at '+width, async ({ page }) => {
    const fip = fixture('./phase3-fixtures/chavez-fip.json')
    await page.setViewportSize({width,height:900})
    await page.route('**/api/**', route => {
      const key = new URL(route.request().url()).pathname.split('/').at(-1)
      return route.fulfill({json:({performance:fip,'appearance-filters':catalog})[key] ?? shell})
    })
    await page.goto('/pitcher/1434?tab=performance&perfSeason=2024&perfCompetition=regular&perfMetric=fip&perfSplit=competition')
    const table = page.getByRole('table',{name:'Fielding independent pitching'})
    await expect(table.getByRole('row',{name:/^FIP /})).toContainText('4.43')
    await expect(table.getByRole('row',{name:/ERA minus FIP/})).toContainText('-1.30')
    await expect(page.getByText(fip.fip_reference.attribution,{exact:true})).toBeVisible()
    await expect(page.getByRole('heading',{name:'Rolling FIP'})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  })
}

for (const width of [1440, 390]) {
  test('independent wOBA allowed and eligible denominators at '+width, async ({page}) => {
    const performance = fixture('./phase3-fixtures/chavez-woba.json')
    await page.setViewportSize({width,height:900})
    await page.route('**/api/**', route => {
      const key = new URL(route.request().url()).pathname.split('/').at(-1)
      return route.fulfill({json:({performance,'appearance-filters':catalog})[key] ?? shell})
    })
    await page.goto('/pitcher/1434?tab=performance&perfSeason=2024&perfCompetition=regular&perfMetric=woba&perfSplit=competition')
    const outcome = page.getByRole('row',{name:/BaseballOS wOBA allowed/}).first()
    await expect(outcome).toContainText('0.314')
    await expect(outcome).toContainText('0.226')
    await page.getByText('wOBA method and coverage',{exact:true}).click()
    const coverage = page.getByRole('table',{name:'wOBA allowed coverage'})
    await expect(coverage.getByRole('row',{name:/Selected/})).toContainText('262')
    await expect(coverage.getByRole('row',{name:/Recent/})).toContainText('28')
    await expect(page.getByRole('heading',{name:'Rolling BaseballOS wOBA allowed'})).toBeVisible()
    await expect(page.getByText(performance.woba_reference.attribution,{exact:true})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (process.env.WOBA_SHOTS) {
      await page.getByRole('heading',{name:'Opponent performance'}).evaluate(e=>e.scrollIntoView({block:'start'}))
      await page.screenshot({path:join(process.env.WOBA_SHOTS,width+'-woba.png')})
    }
  })
}

test('uncalibrated wOBA selection explains the competition restriction', async ({page}) => {
  const performance = { ...structuredClone(boyd.performance), metric:'woba', woba_reference:null }
  // Model the unsupported metric contract returned by the same Performance reader.
  for (const sample of [performance.baseline, performance.recent, ...Object.values(performance.splits)]) {
    sample.advanced = {...sample.advanced, woba:{value:null, covered:0, denominator:null}}
  }
  await page.route('**/api/**', route => {
    const key = new URL(route.request().url()).pathname.split('/').at(-1)
    return route.fulfill({json:key==='performance' ? performance : boyd[key] ?? boyd.shell})
  })
  await page.goto('/pitcher/124?tab=performance&perfSeason=2024&perfCompetition=postseason&perfMetric=woba')
  await expect(page.getByText('This selection has no approved regular-season wOBA calibration.')).toBeVisible()
  await expect(page.getByRole('table',{name:'Opponent performance'})).not.toContainText('BaseballOS wOBA allowed')
})
