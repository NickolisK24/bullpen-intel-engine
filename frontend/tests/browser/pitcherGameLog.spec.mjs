import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pitcherPayload } from './fixtures.mjs'

const fixture = (id) =>
  JSON.parse(readFileSync(new URL(`./pp04-fixtures/example-${id}.json`, import.meta.url)))
async function replay(page, id) {
  const f = fixture(id),
    calls = []
  await page.route('**/api/**', async (route) => {
    const u = new URL(route.request().url())
    let key
    if (u.pathname.includes('/fatigue/')) key = 'shell'
    else if (u.pathname.endsWith('appearance-filters')) key = 'filters'
    else if (u.pathname.endsWith('/appearances')) key = 'ledger'
    else key = u.searchParams.get('section') || 'detail'
    calls.push(key)
    const result = key === 'shell' ? { ...pitcherPayload, ...f.shell } : f[key]
    await route.fulfill({ json: result ?? {} })
  })
  return { f, calls }
}
async function capture(page, name) {
  if (process.env.PP04_SCREENSHOTS)
    await page.screenshot({ path: resolve(process.env.PP04_SCREENSHOTS, name + '.png') })
}
test('lazy game log and selected-game evidence, keyboard, and history', async ({ page }) => {
  const { calls, f } = await replay(page, 722)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/pitcher/722?logCompetition=postseason')
  const header = await page.getByRole('heading', { name: f.shell.pitcher.full_name }).elementHandle()
  expect(calls).toEqual(['shell'])
  await page.getByRole('tab', { name: 'Overview' }).focus()
  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: 'Game Log' })).toBeFocused()
  const row = page.getByRole('button', { name: /2026-10-07/ })
  await expect(row).toBeVisible()
  expect(calls).toEqual(['shell', 'filters', 'ledger'])
  await row.click()
  await expect(page.getByText('Pitch mix', { exact: true })).toBeVisible()
  expect(calls.at(-1)).toBe('detail')
  await page
    .getByRole('heading', { name: 'Game Log', exact: true })
    .evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await capture(page, 'desktop-expanded')
  await page.getByRole('button', { name: 'Batter sequence' }).click()
  await expect.poll(() => calls.at(-1)).toBe('batters')
  await page.getByRole('button', { name: 'Pitch-by-pitch' }).click()
  await expect(page.getByText(/Count after/).first()).toBeVisible()
  await page.getByText(/Plate location ·/).scrollIntoViewIfNeeded()
  await capture(page, 'qualified-pitches')
  await page.goBack()
  await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
  expect(await header.evaluate((node) => node.isConnected)).toBe(true)
  await page.goForward()
  await expect(row).toBeVisible()
  expect(calls.filter((k) => k === 'shell')).toHaveLength(1)
})
test('recovered historical outing at mobile width and invalid direct link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const { f } = await replay(page, 1434)
  const url = '/pitcher/1434?tab=game-log&logSeason=2024&logCompetition=regular'
  await page.goto(url)
  const row = page.getByRole('button', { name: /2024-09-10/ })
  await row.click()
  await expect(page.getByText(/Batter sequence unavailable/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pitch-by-pitch' })).toHaveCount(0)
  await expect(page.getByLabel('From', { exact: true })).toHaveValue(f.query.from)
  await expect(page.getByLabel('From', { exact: true })).toHaveCSS('text-align', 'left')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await row.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await capture(page, 'mobile-historical')
  await page.goto(url + '&logFrom=2024-02-30')
  await expect(page.getByText('Unsupported Game Log filters.', { exact: false })).toBeVisible()
})

test('changed continuation restarts the selection and leaving cancels pending detail', async ({ page }) => {
  await replay(page, 1434)
  let pageRequests = 0
  await page.route('**/appearances?**', (route) => {
    pageRequests++
    const cursor = new URL(route.request().url()).searchParams.get('cursor')
    return cursor
      ? route.fulfill({ status: 409, json: { error: 'selection_changed' } })
      : route.fulfill({ json: fixture(1434).ledger })
  })
  await page.goto('/pitcher/1434?tab=game-log&logSeason=2024&logCompetition=regular')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByText(/recorded selection changed/)).toBeVisible()
  await page.getByRole('button', { name: /retry|try again/i }).click()
  await expect(page.getByText(/Page 1 ·/)).toBeVisible()
  expect(pageRequests).toBe(3)
  let pending
  await page.route('**/appearances/744807?**', (route) => {
    pending = route
  })
  await page.getByRole('button', { name: /2024-09-10/ }).click()
  await expect.poll(() => !!pending).toBe(true)
  const failed = page.waitForEvent('requestfailed', (req) => req.url().includes('/appearances/744807?'))
  await page.getByRole('tab', { name: 'Overview' }).click()
  await failed
  await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
})
