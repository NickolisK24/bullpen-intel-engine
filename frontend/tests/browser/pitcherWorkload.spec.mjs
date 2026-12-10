import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { pitcherPayload } from './fixtures.mjs'

function fixture(name) {
  return JSON.parse(readFileSync(new URL(`./pp03-fixtures/${name}.json`, import.meta.url)))
}
const competitive = {
  ...pitcherPayload,
  pitcher: { ...pitcherPayload.pitcher, jersey_number: '28', mlb_id: 999101, team_id: 147, team_name: 'New York Yankees', team_abbreviation: 'NYY' },
  current_fatigue: { appearances_last_7: 3, pitches_last_7_days: 52, calculated_at: '2026-09-02' },
  last_workload_appearance: { game_date: '2026-09-01', pitches: 16 },
  freshness: { ...pitcherPayload.freshness, availability_reference_date: '2026-09-03', product_current_date: '2026-09-03' },
}
async function intercept(page, shell = competitive, custom, groups) {
  const records = []
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url())
    if (url.pathname.endsWith('/appearance-filters')) {
      records.push(url.pathname)
      return route.fulfill({ json: {
        pitcher: { id: shell.pitcher.id }, competition: url.searchParams.get('competition'),
        scope: url.searchParams.get('scope'), clubs: {147:'NYY',121:'NYM'}, season_coverage: {},
        groups: groups ?? [
          {season:2026,team_id:147,qualified:6,first_date:'2026-08-15',last_date:'2026-10-07',partial:true},
          {season:2025,team_id:147,qualified:6,first_date:'2025-09-02',last_date:'2025-09-27',partial:false},
          {season:2025,team_id:121,qualified:2,first_date:'2025-06-01',last_date:'2025-06-29',partial:false},
        ],
      } })
    }
    if (url.pathname.endsWith('/workload')) {
      records.push(url.pathname + url.search)
      if (custom) return custom(route)
      return route.fulfill({ json: fixture(shell.pitcher.id === 722 ? 'offseason-workload' : 'competitive-' + url.searchParams.get('window')) })
    }
    if (url.pathname.startsWith('/api/bullpen/fatigue/')) {
      records.push(url.pathname)
      return route.fulfill({ json: shell })
    }
    return route.fulfill({ json: {} })
  })
  return records
}

test('lazy module, one request per window, persistent identity and history', async ({ page }) => {
  const calls = await intercept(page)
  await page.goto('/pitcher/101')
  const overview = page.getByRole('tab', { name: 'Overview' })
  const header = await page.getByRole('heading', { name: 'Fixture Reliever' }).elementHandle()
  expect(calls).toHaveLength(1)
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(r => /assets\/PitcherWorkload-/.test(r.name)))).toBe(false)
  await overview.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: '14d', exact: true })).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('region', { name: 'Pitch counts by appearance' }).getByRole('listitem')).toHaveCount(6)
  expect(calls).toHaveLength(3)
  await page.getByRole('button', { name: '3d', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Pitch counts by appearance' }).getByRole('listitem')).toHaveCount(2)
  expect(calls).toHaveLength(4)
  await page.goBack()
  await expect(page.getByRole('region', { name: 'Pitch counts by appearance' }).getByRole('listitem')).toHaveCount(6)
  expect(await header.evaluate(node => node.isConnected)).toBe(true)
  await page.goBack()
  await expect(overview).toHaveAttribute('aria-selected','true')
  expect(calls.filter(s => s.includes('/fatigue/'))).toHaveLength(1)
})

test('analytical errors can retry and navigation aborts pending work', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.fetch
    window.fetch = (input, opts) => {
      if (String(input).includes('/workload?')) window.workSignal = opts?.signal
      return original(input, opts)
    }
  })
  let release
  const gate = new Promise(resolve => { release = resolve })
  let attempts = 0
  await intercept(page, competitive, async route => {
    if (++attempts === 1) return route.fulfill({ status: 400, json: { error: 'invalid_date_range' } })
    await gate
    return route.fulfill({ json: fixture('competitive-14') }).catch(() => {})
  })
  try {
    await page.goto('/pitcher/101?tab=workload')
    await page.getByRole('button', { name: /retry|try again/i }).click()
    await expect(page.getByText('Loading recorded workload…')).toBeVisible()
    await page.getByRole('tab', { name: 'Overview' }).click()
    await expect.poll(() => page.evaluate(() => window.workSignal?.aborted)).toBe(true)
  } finally { release() }
})

for (const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['offseason',1440,1000]]) {
  test(`analytical profile fits ${name}`, async ({ page }, info) => {
    await page.setViewportSize({width,height})
    const winter = name === 'offseason'
    await intercept(page,winter ? fixture('offseason-shell') : competitive)
    await page.goto(`/pitcher/${winter ? '722' : '101'}?tab=workload`)
    if (winter) {
      await expect(page.getByText('Historical recorded workload · 2026-10-28')).toBeVisible()
      await expect(page.getByText('No qualifying appearances recorded in this window.')).toBeVisible()
    } else {
      await expect(page.getByRole('heading',{name:'Observed deployment'})).toBeVisible()
      await expect(page.getByText('Recent deployment shifted toward later-inning, higher-leverage work.')).toBeVisible()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (name === 'desktop') {
      const scan = await new AxeBuilder({page}).include('[role="tabpanel"]').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
      expect(scan.violations.map(v => v.id)).toEqual([])
    }
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true })
  })
}

test('a traded pitcher can inspect recovered club facts without changing his current header', async ({page}) => {
  const calls = await intercept(page,fixture('offseason-shell'),route => route.fulfill({json:fixture('recovered-blackburn')}))
  await page.goto('/pitcher/722?tab=workload&workThrough=2025-09-27&workWindow=30&workClub=147')
  await expect(page.getByText('Historical recorded workload · 2025-09-27')).toBeVisible()
  await expect(page.getByRole('region',{name:'Pitch counts by appearance'}).getByRole('listitem')).toHaveCount(6)
  await expect(page.getByLabel('Club at appearance')).toHaveValue('147')
  await expect(page.getByText('144',{exact:true})).toBeVisible()
  await expect(page.getByText('0/6 with counts',{exact:true})).toBeVisible()
  await expect(page.getByText('Recorded Bullpen Workload',{exact:true})).toBeVisible()
  expect(calls.filter(s => s.includes('/workload?'))).toHaveLength(1)
  await page.getByRole('tab',{name:'Overview'}).click()
  await page.getByRole('tab',{name:'Workload & Deployment'}).click()
  await expect(page.getByLabel('Through date')).toHaveValue('2025-09-27')
})

for (const width of [1440, 390]) {
  test(`appearance filter options and date bounds at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:900})
    await intercept(page, competitive, route => {
      const params = new URL(route.request().url()).searchParams
      const body = fixture('competitive-14')
      Object.assign(body.filters, {
        season:Number(params.get('season')) || null, through:params.get('through'),
        team_id:Number(params.get('team_id')) || null, competition:params.get('competition'),
      })
      body.club_options = {147:'NYY'}
      return route.fulfill({json:body})
    })
    await page.goto('/pitcher/101?tab=workload&workSeason=2025')
    const season = page.locator('label').filter({hasText:/^Season/}).locator('select')
    const club = page.getByLabel('Club at appearance')
    const date = page.getByLabel('Through date')
    await expect(season.locator('option')).toHaveText(['By date','2026 · Partial coverage','2025 · Completeness unverified'])
    await expect(date).toHaveValue('2025-09-27')
    await expect(date).toHaveAttribute('min','2025-06-01')
    await expect(date).toHaveAttribute('max','2025-09-27')
    await expect(club.locator('option')).toHaveText(['All clubs','NYM','NYY'])
    await club.selectOption('121')
    await expect(date).toHaveValue('2025-06-29')
    await expect(season.locator('option')).toHaveText(['By date','2025 · Completeness unverified'])
    await page.goBack()
    await expect(date).toHaveValue('2025-09-27')
    await date.fill('2025-09-20')
    await expect(club.locator('option')).toHaveText(['All clubs','NYY'])
    await page.goto('/pitcher/101?tab=workload&workSeason=1876')
    await expect(page.getByText('No recorded appearance evidence supports these filters.')).toBeVisible()
    await page.getByRole('button',{name:'Reset workload filters'}).click()
    await expect(season).toHaveValue('')
    await page.goto('/pitcher/101?tab=workload&workSeason=2025&workThrough=2025-12-31')
    await expect(page.getByRole('button',{name:'Reset workload filters'})).toBeVisible()
  })
}
test('no qualifying history leaves the date unavailable', async ({page}) => {
  await intercept(page,fixture('offseason-shell'),undefined,[])
  await page.goto('/pitcher/722?tab=workload')
  await expect(page.getByText('No qualified appearance history for this selection.')).toBeVisible()
  await expect(page.getByLabel('Through date')).toBeDisabled()
  await expect(page.getByLabel('Club at appearance').locator('option')).toHaveText(['All clubs'])
})

test('complete coverage is explicitly bounded to the verified date', async ({page}) => {
  await intercept(page)
  await page.route('**/appearance-filters?**', route => route.fulfill({json:{
    pitcher:{id:101}, scope:'all', competition:'regular', clubs:{147:'NYY'}, season_coverage:{2026:'complete'},
    groups:[{season:2026,team_id:147,qualified:6,first_date:'2026-08-15',last_date:'2026-09-02',partial:false}],
  }}))
  await page.goto('/pitcher/101?tab=workload&workCompetition=regular')
  await expect(page.getByRole('option',{name:'2026 · Complete through 2026-09-02'})).toHaveCount(1)
})

test('native through date centers the selected text at mobile width', async ({ page }) => {
  await page.setViewportSize({width:390,height:844})
  await intercept(page,fixture('offseason-shell'),route => route.fulfill({json:fixture('recovered-blackburn')}))
  await page.goto('/pitcher/722?tab=workload&workThrough=2025-09-27&workWindow=30&workClub=147')
  const date = page.getByLabel('Through date')
  await expect(date).toHaveValue('2025-09-27')
  await expect(date).toHaveAttribute('type','date')
  await expect(date).toHaveCSS('text-align','left')
  await page.evaluate(() => document.fonts.ready)
  const png = (await date.screenshot()).toString('base64')
  // Measure the bright date glyphs in the left half, away from borders and picker icon.
  const centerOffset = await page.evaluate(async data => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image,0,0)
    const pixels = ctx.getImageData(0,0,image.width,image.height).data
    const rows = []
    for (let y = 2; y < image.height - 2; y++) {
      for (let x = 5; x < image.width / 2; x++) {
        const i = (y * image.width + x) * 4
        if (Math.min(pixels[i],pixels[i+1],pixels[i+2]) >= 100) {
          rows.push(y)
          break
        }
      }
    }
    return Math.abs((rows[0] + rows.at(-1) + 1) / 2 - image.height / 2)
  },png)
  expect(centerOffset).toBeLessThanOrEqual(2)
})
