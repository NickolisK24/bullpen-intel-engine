import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {
  productionPayload,
  quietPayload,
  unavailablePayload,
} from '../fixtures/tonightV1Fixtures.mjs'

const TONIGHT_REQUEST = '/api/bullpen/intelligence/tonight?contract=tonight_v1'
const LEGACY_HOME_SELECTORS = ['#daily-edition', '#since-yesterday', '#bullpen-picture', '#explore-baseballos', '#audience-signup']

async function installTonightFixture(page, { body = productionPayload(), failures = 0 } = {}) {
  const requests = []
  let remaining = failures
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url())
    requests.push(`${url.pathname}${url.search}`)
    if (url.pathname.endsWith('/bullpen/intelligence/tonight') && url.searchParams.get('contract') === 'tonight_v1') {
      if (remaining > 0) {
        remaining -= 1
        await route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"unavailable"}' })
        return
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
      return
    }
    await route.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"not mocked"}' })
  })
  return requests
}

function collectAppErrors(page) {
  const errors = []
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`))
  page.on('console', message => {
    if (message.type() !== 'error') return
    if (/fonts\.(googleapis|gstatic)\.com/.test(message.location()?.url || '')) return
    errors.push(`console: ${message.text()}`)
  })
  return errors
}

async function expectNoPageOverflow(page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1)
}

async function tonightContent(page) {
  const pks = (testId) => page.getByTestId(testId).getByTestId('tonight-game-card')
    .evaluateAll(nodes => nodes.map(node => node.getAttribute('data-game-pk')))
  return {
    lead: await page.getByTestId('tonight-lead').innerText(),
    featured: await pks('tonight-featured'),
    slate: await pks('tonight-slate'),
    changes: await page.getByTestId('tonight-change').evaluateAll(nodes => nodes.map(node => node.querySelector('p.text-sm')?.textContent)),
    links: await page.locator('[data-testid="tonight-page"] a[data-link]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))),
  }
}

const tonightNavItem = (page) => page.locator('#primary-navigation a.nav-item[href="/"]')

for (const width of [390, 768, 1440]) {
  test(`TN-10 / renders Tonight v1 at ${width}px with one request and no legacy Home`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors = collectAppErrors(page)
    const requests = await installTonightFixture(page)
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: 'Tonight in MLB Bullpens' })).toBeVisible()
    await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
    await expect(page.getByTestId('tonight-lead')).toBeVisible()
    await expect(page.getByTestId('tonight-featured')).toBeVisible()
    await expect(page.getByTestId('tonight-changes')).toBeVisible()
    await expect(page).toHaveTitle('BaseballOS | Tonight in MLB Bullpens')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://baseballos.app/')
    for (const selector of LEGACY_HOME_SELECTORS) await expect(page.locator(selector)).toHaveCount(0)
    await expect(page.getByText('Daily Edition')).toHaveCount(0)
    await expect(page.getByText('Since Yesterday')).toHaveCount(0)

    await expect(tonightNavItem(page)).toHaveAttribute('aria-current', 'page')
    await expect(tonightNavItem(page)).toContainText('Tonight')
    await expect(page.locator('#primary-navigation a[aria-current="page"]')).toHaveCount(1)

    await expectNoPageOverflow(page)
    expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([])
    expect(requests).toEqual([TONIGHT_REQUEST])
    expect(errors).toEqual([])
  })
}

test('TN-10 / and /tonight render equivalent Tonight content and both mark Tonight active', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const requests = await installTonightFixture(page)
  await page.goto('/')
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  const root = await tonightContent(page)

  await page.goto('/tonight')
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  const alias = await tonightContent(page)
  expect(alias).toEqual(root)
  const games = productionPayload().games
  const byStates = (states) => games.filter(game => states.includes(game.state)).map(game => String(game.game_pk))
  expect(root.slate).toEqual([...byStates(['live', 'suspended']), ...byStates(['scheduled', 'uncertain', 'postponed'])])
  await expect(tonightNavItem(page)).toHaveAttribute('aria-current', 'page')
  await expect(page).toHaveTitle('BaseballOS | Tonight in MLB Bullpens')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://baseballos.app/')
  expect(requests).toEqual([TONIGHT_REQUEST, TONIGHT_REQUEST])
})

test('TN-10 /today redirects to / once and renders Tonight', async ({ page }) => {
  const requests = await installTonightFixture(page)
  await page.goto('/today')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  expect(requests).toEqual([TONIGHT_REQUEST])
})

test('TN-10 direct refresh of / and /tonight, brand link, and in-app nav keep one request per page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const requests = await installTonightFixture(page)
  await page.goto('/')
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  await page.reload()
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  await page.goto('/tonight')
  await page.reload()
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  expect(requests).toEqual(Array(4).fill(TONIGHT_REQUEST))

  // Brand returns to / from another route; the nav Tonight item does too.
  await page.getByTestId('tonight-slate').getByTestId('tonight-game-card').first().locator('[data-link="matchup"]').click()
  await expect(page).toHaveURL(/\/matchup\/\d+$/)
  await page.getByTestId('brand-home-link').click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Tonight in MLB Bullpens' })).toBeVisible()
  await page.locator('#primary-navigation a[href="/dashboard"]').click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await tonightNavItem(page).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  const tonightRequests = requests.filter(entry => entry.includes('/intelligence/tonight'))
  expect(tonightRequests.every(entry => entry === TONIGHT_REQUEST)).toBe(true)
})

test('TN-10 mobile menu reaches Tonight by keyboard with an accurate active state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await installTonightFixture(page)
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  const item = tonightNavItem(page)
  await expect(item).toBeVisible()
  await expect(item).not.toHaveAttribute('aria-current', 'page')
  await item.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Tonight in MLB Bullpens' })).toBeVisible()
  await expect(tonightNavItem(page)).toHaveAttribute('aria-current', 'page')
})

test('TN-10 root unavailable, quiet day and error/retry states', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 })
  await installTonightFixture(page, { body: unavailablePayload() })
  await page.goto('/')
  await expect(page.getByTestId('tonight-unavailable')).toContainText("Tonight's trusted bullpen edition isn't available yet.")
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([])

  await page.unroute('**/api/**')
  await installTonightFixture(page, { body: quietPayload() })
  await page.reload()
  await expect(page.getByTestId('tonight-quiet')).toContainText("No MLB games are on tonight's slate.")

  await page.unroute('**/api/**')
  const requests = await installTonightFixture(page, { failures: 1 })
  await page.reload()
  await expect(page.getByRole('alert')).toContainText("Tonight's bullpen view couldn't be loaded.")
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByTestId('tonight-slate').getByTestId('tonight-game-card')).toHaveCount(14)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  expect(requests).toEqual([TONIGHT_REQUEST, TONIGHT_REQUEST])
})

for (const width of [390, 1440]) {
  test(`Offseason discovery at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    const body = { ...unavailablePayload({ withPublication: false }), season_state: 'offseason' }
    const requests = await installTonightFixture(page, { body })
    const search = []
    await page.route('**/api/search?*', async route => {
      search.push(new URL(route.request().url()).searchParams.get('q'))
      if (search.length === 1) return route.fulfill({ json: { status: 'unavailable' } })
      const results = [
        { entity_type: 'pitcher', primary_label: 'Jesse Chavez', id: 1434 },
        { entity_type: 'team', primary_label: 'Boston Red Sox', metadata: { team_abbreviation: 'BOS' } },
      ]
      return route.fulfill({ json: { status: 'available', groups: results.map(r => ({
        entity_type: r.entity_type, status: 'available', results: [r],
      })) } })
    })
    const response = page.waitForResponse(r => r.url().includes(TONIGHT_REQUEST))
    await page.goto('/')
    expect((await response).request().headers().accept).toBe('application/json;profile=seasonal-home')
    const home = page.getByTestId('tonight-page')
    await expect(home.getByRole('heading', { level: 1 })).toContainText('MLB Offseason')
    await expect(home.getByTestId('tonight-summary')).toHaveCount(0)
    await expect(home.getByText(/transactions|History & Evidence/i)).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const paths = new Set()
    for (const button of await home.getByRole('group', {name: 'Division'}).getByRole('button').all()) {
      await button.click()
      const links = home.locator('a[href^="/history/team/"]')
      await expect(links).toHaveCount(5)
      for (const path of await links.evaluateAll(nodes => nodes.map(n => n.pathname))) paths.add(path)
    }
    expect(paths.size).toBe(30)
    expect(requests).toEqual([TONIGHT_REQUEST])
    expect(search).toHaveLength(0)
    await home.getByRole('button', { name: 'Find a pitcher' }).click()
    const input = home.getByRole('searchbox')
    await expect(input).toBeFocused()
    await input.fill('Chavez')
    await home.getByRole('button', { name: 'Retry search' }).click()
    await expect(home.getByRole('link', { name: /Boston Red Sox/ })).toHaveAttribute('href', '/history/team/BOS')
    expect(search).toEqual(['Chavez','Chavez'])
    const scan = await new AxeBuilder({ page }).include('[data-testid="tonight-page"]').analyze()
    expect(scan.violations.map(v => v.id)).toEqual([])
    await home.getByRole('link', { name: /Jesse Chavez/ }).click()
    await expect(page).toHaveURL(/\/pitcher\/1434$/)
    await page.goBack()
    await home.getByRole('link', { name: /Boston Red Sox/ }).click()
    await expect(page).toHaveURL(/\/history\/team\/BOS$/)
  })
}
