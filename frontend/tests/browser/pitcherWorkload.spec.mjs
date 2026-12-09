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
async function intercept(page, shell = competitive, custom) {
  const records = []
  await page.route('**/api/**', async route => {
    const url = new URL(route.request().url())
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
  expect(calls).toHaveLength(2)
  await page.getByRole('button', { name: '3d', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Pitch counts by appearance' }).getByRole('listitem')).toHaveCount(2)
  expect(calls).toHaveLength(3)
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
