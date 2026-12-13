import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const summary = load('./pp06-fixtures/summary.json')
const cutter = load('./pp06-fixtures/cutter.json')
const recent = load('./pp06-fixtures/recent.json')
const locations = load('./pp06-fixtures/locations.json')
const { shell } = load('./pp04-fixtures/example-1434.json')
const { catalog } = load('./pp05-fixtures/chavez-2024.json')
const url = '/pitcher/1434?arsSeason=2024&arsCompetition=regular'
async function replay(page) {
  const requests = []
  await page.route('**/api/**', (route) => {
    const u = new URL(route.request().url())
    const kind = u.searchParams.get('section') || u.pathname.split('/').at(-1)
    requests.push(kind)
    const response =
      u.searchParams.get('count_after') === '1-1'
        ? recent
        : u.searchParams.get('type') === 'FC'
          ? cutter
          : summary
    return route.fulfill({
      json: { 1434: shell, 'appearance-filters': catalog, arsenal: response, locations }[kind],
    })
  })
  return requests
}
for (const width of [1440, 390]) {
  test(
    'historical pitch mix, selected-game independence and location expansion at width ' + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
      const requests = await replay(page)
      await page.goto(url)
      const header = await page.getByRole('heading', { name: 'Jesse Chavez' }).elementHandle()
      expect(requests).toEqual(['1434'])
      await page.getByRole('tab', { name: 'Arsenal' }).click()
      const mix = page.getByRole('table', { name: 'Pitch composition' })
      await expect(mix.getByRole('row', { name: /FC/ })).toContainText('533')
      expect(requests).toEqual(['1434', 'appearance-filters', 'arsenal'])
      await expect(
        page.getByRole('table', { name: 'Matched pitch outcomes' }).getByRole('row', { name: /CSW/ }),
      ).toContainText('202 / 732')
      await expect(page.getByLabel('From', { exact: true })).toHaveCSS('text-align', 'left')
      await page.getByLabel('Trend measurement').selectOption('usage')
      await expect(page.getByRole('img', { name: 'Monthly observations by pitch type in %' })).toBeVisible()
      expect(requests.length).toBe(3)
      await page.getByLabel('Trend measurement').selectOption('mph')
      await page.getByRole('button', { name: 'More columns' }).click()
      const table = page.getByRole('region', { name: 'Pitch characteristics columns' })
      expect(await table.evaluate((e) => e.scrollWidth >= e.clientWidth)).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.getByRole('button', { name: 'Fewer columns' }).click()
      if (process.env.PP06_SCREENSHOTS) {
        await (
          width === 390
            ? page.getByText('Pitch composition', { exact: true }).first()
            : page.getByRole('tab', { name: 'Arsenal' })
        ).evaluate((n) => n.scrollIntoView({ block: 'start' }))
        await page.screenshot({
          path: resolve(process.env.PP06_SCREENSHOTS, width === 390 ? 'mobile.png' : 'desktop.png'),
        })
      }
      await page.getByRole('button', { name: 'Expand location plot' }).click()
      await expect(page.getByText(/240 of 1,044 paired locations/)).toBeVisible()
      expect(requests.filter((x) => x === 'locations')).toHaveLength(1)
      await page.goBack()
      await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
      expect(await header.evaluate((e) => e.isConnected)).toBe(true)
    },
  )
}

test('invalid URL, API failure and cancellation stay local to Arsenal', async ({ page }) => {
  await replay(page)
  await page.goto(url + '&tab=arsenal&arsRecent=101')
  await expect(page.getByText(/Unsupported Arsenal filters/)).toBeVisible()
  await page.route('**/arsenal?**', (r) => r.fulfill({ status: 503, body: 'Unavailable' }))
  await page.goto(url + '&tab=arsenal')
  await expect(page.getByRole('button', { name: /try again|retry/i })).toBeVisible()
  await page.addInitScript(() => {
    const fetcher = window.fetch
    window.fetch = function (path, opts) {
      if (String(path).includes('/arsenal?')) window.arsenalSignal = opts.signal
      return fetcher.apply(this, arguments)
    }
  })
  await page.route('**/arsenal?**', () => {})
  await page.goto(url + '&tab=arsenal')
  await expect.poll(() => page.evaluate(() => window.arsenalSignal?.aborted)).toBe(false)
  await page.getByRole('tab', { name: 'Overview' }).click()
  await expect.poll(() => page.evaluate(() => window.arsenalSignal?.aborted)).toBe(true)
})

test('pitch filters, comparison period, history and correction recovery', async ({ page }) => {
  const calls = await replay(page)
  await page.goto(url + '&tab=arsenal')
  await page.getByLabel('Pitch type', { exact: true }).selectOption('FC')
  await expect(page).toHaveURL(/arsType=FC/)
  await expect(page.getByRole('table', { name: 'Pitch composition' }).getByRole('row')).toHaveCount(2)
  await page.getByLabel('Compare with last').selectOption('days14')
  await page.getByLabel('Count after pitch').selectOption('1-1')
  await expect(page.getByText(/14 days.*qualified throws/)).toBeVisible()
  await expect(
    page.getByRole('table', { name: 'Pitch composition' }).getByRole('row', { name: /FC/ }),
  ).toContainText('79')
  await page.goBack()
  await expect(page.getByLabel('Count after pitch')).toHaveValue('')
  await page.goForward()
  await expect(page.getByLabel('Count after pitch')).toHaveValue('1-1')
  await page.route('**/arsenal?**', (route) =>
    new URL(route.request().url()).searchParams.get('section') === 'locations'
      ? route.fulfill({ status: 409, json: { error: 'selection_changed' } })
      : route.fallback(),
  )
  await page.getByRole('button', { name: 'Expand location plot' }).click()
  await expect(page.getByText(/Pitch evidence changed/)).toBeVisible()
  const before = calls.filter((x) => x === 'arsenal').length
  await page.getByRole('button', { name: /try again|retry/i }).click()
  await expect.poll(() => calls.filter((x) => x === 'arsenal').length).toBe(before + 1)
})

for (const width of [1440, 390]) {
  test('retained Savant filters and batter limits at width ' + width, async ({page}) => {
    const fx = load('./pp06-fixtures/tracking.json')
    await page.setViewportSize({width,height:width === 390 ? 844 : 1000})
    const calls = []
    await page.route('**/api/**', route => {
      const u = new URL(route.request().url())
      const kind = u.pathname.split('/').at(-1)
      if (kind !== 'arsenal') return route.fulfill({json:kind === '124' ? fx.shell : fx.catalog})
      calls.push(u.searchParams)
      const key = u.searchParams.get('section') || (u.searchParams.get('count_before') ? 'first' : u.searchParams.get('stance') ? 'left' : 'summary')
      return route.fulfill({json:fx[key]})
    })
    await page.goto('/pitcher/124?tab=arsenal&arsSeason=2024&arsCompetition=postseason&arsFrom=2024-10-12&arsThrough=2024-10-12')
    await expect(page.getByLabel('Count before pitch')).toBeVisible()
    await page.getByLabel('Batter stance').selectOption('L')
    await page.getByLabel('Count before pitch').selectOption('0-0')
    await expect(page.getByRole('table',{name:'Pitch composition'})).toBeVisible()
    expect(calls.at(-1).get('stance')).toBe('L')
    expect(calls.at(-1).get('count_before')).toBe('0-0')
    expect(calls.at(-1).has('count_after')).toBe(false)
    await page.goBack()
    await page.goBack()
    await expect(page.getByLabel('Batter stance')).toHaveValue('')
    await page.getByRole('button',{name:'Expand location plot'}).click()
    await page.getByText('Batter-specific zone and spin axis',{exact:true}).click()
    await expect(page.getByRole('img',{name:/Batter zone from/})).toBeVisible()
    await expect(page.getByRole('table',{name:'Matched pitch outcomes'}).getByText('In-zone contact',{exact:true})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    if (process.env.PP06_SCREENSHOTS) {
      await page.getByText('Batter-specific zone and spin axis',{exact:true}).evaluate(node => node.scrollIntoView({block:'center'}))
      await page.screenshot({path:resolve(process.env.PP06_SCREENSHOTS, width===390?'tracking-mobile.png':'tracking-desktop.png')})
    }
  })
}
