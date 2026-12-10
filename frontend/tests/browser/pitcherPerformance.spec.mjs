import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const load = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const sample = load('./pp05-fixtures/chavez-2024.json')
const { shell } = load('./pp04-fixtures/example-1434.json')
async function replay(page) {
  const calls = []
  await page.route('**/api/**', (r) => {
    const query = new URL(r.request().url()).searchParams
    const performance =
      query.get('comparison') === 'days14'
        ? { ...sample.response, ...load('./pp05-fixtures/days14.json') }
        : sample.response
    const path = new URL(r.request().url()).pathname,
      part = path.split('/').at(-1)
    calls.push(part)
    return r.fulfill({
      json: part === 'appearance-filters' ? sample.catalog : part === 'performance' ? performance : shell,
    })
  })
  return calls
}
const url = '/pitcher/1434?perfSeason=2024&perfCompetition=regular'
for (const width of [1440, 390]) {
  test('recorded performance, comparisons and historical header at width ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
    const calls = await replay(page)
    await page.goto(url)
    const header = await page.getByRole('heading', { name: 'Jesse Chavez' }).elementHandle()
    expect(calls).toEqual(['1434'])
    const overview = page.getByRole('tab', { name: 'Overview' })
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Performance' })).toBeFocused()
    await expect(page.getByRole('heading', { name: 'Recorded performance' })).toBeVisible()
    expect(calls.filter((c) => c === 'performance')).toHaveLength(1)
    const table = page.getByRole('table', { name: 'Pooled rates' })
    await expect(table.getByRole('row', { name: /WHIP/ })).toContainText('1.25')
    await expect(page.getByText(/Rates with insufficient inputs/)).toBeVisible()
    await expect(page.getByRole('combobox', { name: 'Season', exact: true })).toHaveAccessibleDescription(
      'Complete through 2024-09-17',
    )
    await expect(page.getByLabel('Through', { exact: true })).toHaveValue('2024-09-17')
    await expect(page.getByLabel('Through', { exact: true })).toHaveCSS('text-align', 'left')
    await expect(page.getByRole('img', { name: /WHIP by ending appearance/ })).toBeVisible()
    const anchor = page.getByRole('heading', { name: 'Performance', exact: true })
    if (process.env.PP05_DATE_SHOT && width === 390) {
      await page.getByLabel('Through', { exact: true }).screenshot({ path: process.env.PP05_DATE_SHOT })
    }
    if (process.env.PP05_SCREENSHOTS) {
      await anchor.evaluate((e) => e.scrollIntoView({ block: 'start' }))
      await page.screenshot({
        path: resolve(process.env.PP05_SCREENSHOTS, width === 390 ? 'mobile.png' : 'desktop.png'),
      })
      if (width === 1440) {
        await page.evaluate(() => scrollTo(0, 0))
        await page.screenshot({ path: resolve(process.env.PP05_SCREENSHOTS, 'offseason.png') })
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.goBack()
    // Arrow navigation also visited Workload. Directly return to the existing shell.
    await overview.click()
    expect(await header.evaluate((n) => n.isConnected)).toBe(true)
    expect(calls.filter((c) => c === '1434')).toHaveLength(1)
  })
}
test('invalid analytical URL and cancellation on navigation', async ({ page }) => {
  await replay(page)
  await page.goto(url + '&tab=performance&perfRolling=99')
  await expect(page.getByText(/Unsupported Performance filters/)).toBeVisible()
  let pending = false
  await page.addInitScript(() => {
    const fetcher = window.fetch
    window.fetch = function (path, opts) {
      if (String(path).includes('/performance?')) window.performanceSignal = opts.signal
      return fetcher.apply(this, arguments)
    }
  })
  await page.route('**/performance?**', () => {
    pending = true
  })
  await page.goto(url + '&tab=performance')
  await expect.poll(() => pending).toBe(true)
  await page.getByRole('tab', { name: 'Overview' }).click()
  await expect.poll(() => page.evaluate(() => window.performanceSignal?.aborted)).toBe(true)
})

test('comparison shares the historical population and survives Back and Forward', async ({ page }) => {
  const calls = await replay(page)
  await page.goto(url + '&tab=performance')
  const table = page.getByRole('table', { name: 'Pooled rates' })
  const whip = table.getByRole('row', { name: /WHIP/ })
  await expect(whip).toContainText('0.78')
  await page.getByRole('combobox', { name: 'Comparison', exact: true }).selectOption('days14')
  await expect(whip).toContainText('0.90')
  await expect(page).toHaveURL(/perfComparison=days14/)
  await page.goBack()
  await expect(whip).toContainText('0.78')
  await page.goForward()
  await expect(whip).toContainText('0.90')
  expect(calls.filter((c) => c === '1434')).toHaveLength(1)
  expect(calls.filter((c) => c === 'appearance-filters')).toHaveLength(1)
})

test('offseason shell keeps its current identity through a recorded postseason selection', async ({
  page,
}) => {
  const f = load('./pp05-fixtures/blackburn-postseason.json'),
    calls = []
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    calls.push(path.split('/').at(-1))
    return route.fulfill({
      json: path.endsWith('appearance-filters')
        ? f.catalog
        : path.endsWith('performance')
          ? f.response
          : load('./pp04-fixtures/example-722.json').shell,
    })
  })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/pitcher/722?perfCompetition=postseason')
  const heading = page.getByRole('heading', { name: 'Paul Blackburn' }),
    header = page.locator('header').filter({ has: heading })
  await heading.waitFor()
  const identity = await header.innerText()
  expect(calls).toEqual(['722'])
  await page.getByRole('tab', { name: 'Performance' }).click()
  await expect(page.getByRole('combobox', { name: 'Season', exact: true })).toHaveAccessibleDescription(
    'Completeness unverified',
  )
  const rates = page.getByRole('table', { name: 'Pooled rates' })
  await expect(rates.getByRole('row', { name: /WHIP/ })).toContainText('0.33')
  expect(calls).toEqual(['722', 'appearance-filters', 'performance'])
  expect(await header.innerText()).toBe(identity)
  expect(identity).toContain('Withheld')
  if (process.env.PP05_SCREENSHOTS) {
    await page.evaluate(() => scrollTo(0, 0))
    await page.screenshot({ path: resolve(process.env.PP05_SCREENSHOTS, 'offseason-blackburn.png') })
  }
})

test('qualified postseason components keep inherited evidence and season coverage distinct', async ({ page }) => {
  const existing = load('./pp05-fixtures/blackburn-postseason.json')
  const qualified = { ...existing.response, ...load('./pp05-fixtures/blackburn-round-components.json') }
  await page.route('**/api/**', route => {
    const part = new URL(route.request().url()).pathname.split('/').at(-1)
    return route.fulfill({ json: part === 'performance' ? qualified
      : part === 'appearance-filters' ? existing.catalog : load('./pp04-fixtures/example-722.json').shell })
  })
  await page.goto('/pitcher/722?tab=performance&perfCompetition=postseason')
  await expect(page.getByRole('table', { name: 'Pooled rates' }).getByRole('row', { name: /ERA/ })).toContainText('0.00')
  await expect(page.getByText('4/4 selected relief outings with reconciled runner counts.')).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Season', exact: true })).toHaveAccessibleDescription('Completeness unverified')
})
