import { expect, test } from '@playwright/test'
import { pitcherPayload } from './fixtures.mjs'

const outings = [
  { game_date: '2026-09-01', opponent_abbreviation: 'NYY', pitches_thrown: 12, innings_pitched_outs: 3, strikeouts: 2 },
  { game_date: '2026-08-29', opponent_abbreviation: 'BAL', pitches_thrown: 18, innings_pitched_outs: 3, strikeouts: 1 },
  { game_date: '2026-08-27', opponent_abbreviation: 'BAL', pitches_thrown: 14, innings_pitched_outs: 3, strikeouts: 1 },
]
const sample = {
  start: '2026-08-04', through: '2026-09-02', outings: 3,
  metrics: {
    era: { covered: 3, denominator: 9, unit: 'outs', value: '3.00' },
    whip: { covered: 3, denominator: 9, unit: 'outs', value: '1.00' },
    k_bb_percent: { covered: 3, denominator: 12, unit: 'batters faced', value: '25.00' },
    hr9: { covered: 3, denominator: 9, unit: 'outs', value: '0.00' },
    inherited: { covered: 3, denominator: 2, unit: 'inherited runners', value: '0 of 2' },
  },
}
const active = {
  ...pitcherPayload,
  pitcher: { ...pitcherPayload.pitcher, mlb_id: 999101, jersey_number: '28' },
  arm_context: { mode: 'current', days_rest: 2 },
  current_fatigue: { calculated_at: '2026-09-02T22:00:00Z', appearances_last_7: 3, pitches_last_7_days: 44, innings_last_7_days: 3 },
  last_workload_appearance: { game_date: '2026-09-01', pitches: 12 },
  availability: { ...pitcherPayload.availability, reasons: ['12 pitches in the most recent outing.'] },
  public_role_read: { label: 'Trusted Arm', reason: 'Recent relief outings include repeated late-inning work.',
    evidence: ['Three recorded relief appearances.'], limitations: ['Observed usage only.'] },
  freshness: { ...pitcherPayload.freshness, product_current_date: '2026-09-03', availability_reference_date: '2026-09-03',
    slate_coverage: { coverage_known: true, games_fully_ingested: 1, games_scheduled: 1, slate_date: '2026-09-02' } },
  recent_work: { data_through: '2026-09-02', recent_appearances: outings, workload: { window_14: { pitches_total: 44, appearances: 3 } },
    workload_series: [...outings].reverse().map(o => ({ date: o.game_date, pitches: o.pitches_thrown, opponent: o.opponent_abbreviation })) },
  performance: { recent: sample, season: { ...sample, start: '2026-01-01' } },
}

async function fixture(page, payload, respond) {
  const requests = []
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname
    requests.push(path)
    if (path === `/api/bullpen/fatigue/${payload.pitcher.id}`) {
      if (respond) return respond(route)
      return route.fulfill({ json: payload })
    }
    if (path.endsWith('/publication-history')) return route.fulfill({ json: { pitcher_id: payload.pitcher.id, through: payload.freshness.data_through, days: [] } })
    return route.fulfill({ json: {} })
  })
  return requests
}

test('Overview loads once, keeps identity across tab URLs and retrieves archived reads on demand', async ({ page }) => {
  const requests = await fixture(page, active)
  await page.goto('/pitcher/101?source=board')
  const title = page.getByRole('heading', { name: 'Fixture Reliever' })
  await expect(title).toBeVisible()
  const header = await title.elementHandle()
  const tab = page.getByRole('tab', { name: 'Overview' })
  await expect(page.getByRole('tab')).toHaveCount(5)
  await expect(page.getByRole('tabpanel')).toContainText('3.00')
  await tab.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/source=board&tab=overview/)
  await page.goBack()
  await expect(page).toHaveURL(/source=board$/)
  await page.goForward()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Home')
  await expect(tab).toBeFocused()
  expect(await header.evaluate(node => node.isConnected)).toBe(true)
  expect(requests.filter(path => path.includes('/bullpen/'))).toEqual(['/api/bullpen/fatigue/101'])
  await page.getByRole('button', { name: /Published role and arm reads/ }).click()
  await expect(page.getByLabel('Week ending')).toBeVisible()
  await expect.poll(() => requests.filter(path => path.endsWith('/publication-history')).length).toBe(1)
  const archive = page.getByRole('button', { name: /Published role and arm reads/ })
  await archive.click()
  await expect(page.getByLabel('Week ending')).toBeHidden()
  await archive.click()
  await expect(page.getByLabel('Week ending')).toBeVisible()
  expect(requests.filter(path => path.endsWith('/publication-history'))).toHaveLength(1)
  await page.getByRole('link', { name: 'Open Boston Red Sox Team Board' }).click()
  await expect(page).toHaveURL(/bullpen\?view=board&team=BOS/)
})

test('dense workload stays inside the chart and keeps same-day, zero and unknown observations distinct', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const series = Array.from({ length: 12 }, (_, index) => ({
    game_pk: index + 1, date: '2026-09-01', opponent: 'NYY', pitches: index === 1 ? null : index,
  }))
  const requests = await fixture(page, { ...active, recent_work: { ...active.recent_work, workload_series: series } })
  await page.goto('/pitcher/101')
  const plot = page.getByRole('region', { name: 'Pitch counts by appearance' })
  await expect(plot.getByRole('listitem')).toHaveCount(series.length)
  await expect(plot.getByRole('listitem').nth(0)).toContainText('0 pitches')
  await expect(plot.getByRole('listitem').nth(1)).toContainText('Pitch count unavailable')
  await expect(plot.locator('time[datetime="2026-09-01"]')).toHaveCount(series.length)
  expect(await plot.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await plot.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => plot.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await page.getByText('Sample coverage and denominators').click()
  await expect(page.getByText('3/3 with inputs · 12 batters faced').first()).toBeVisible()
  expect(requests.filter(path => path.includes('/bullpen/'))).toEqual(['/api/bullpen/fatigue/101'])
})

test('request error can retry and partial sections leave identity intact', async ({ page }) => {
  let release
  const gate = new Promise(resolve => { release = resolve })
  let attempts = 0
  await fixture(page, active, async route => {
    attempts++
    if (attempts === 1) {
      await gate
      return route.fulfill({ status: 400, json: { error: 'Profile unavailable' } })
    }
    return route.fulfill({ json: { ...active, recent_work: null, recent_work_status: { status: 'unavailable' }, performance: null } })
  })
  await page.goto('/pitcher/101')
  await expect(page.getByText('Loading pitcher...')).toBeVisible()
  release()
  await page.getByRole('button', { name: /retry|try again/i }).click()
  await expect(page.getByRole('heading', { name: 'Fixture Reliever' })).toBeVisible()
  await expect(page.getByText('Recent work is unavailable.')).toBeVisible()
  await expect(page.getByText('A dated performance sample is unavailable.')).toBeVisible()
  expect(attempts).toBe(2)
})

test('historical context withholds current workload even when a raw availability block exists', async ({ page }) => {
  await fixture(page, { ...active, arm_context: { mode: 'historical', data_through: '2026-10-28', days_rest: null },
    freshness: { data_through: '2026-10-28', product_current_date: '2026-12-09', availability_reference_date: '2026-10-29', is_current: false, is_stale: true },
    current_fatigue: null, recent_work: null, public_role_read: null, season_pitch_characteristics: null, performance: null })
  await page.goto('/pitcher/101?tab=history')
  await expect(page.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Recorded Bullpen Workload' })).toBeVisible()
  await expect(page.locator('header').filter({ hasText: 'Fixture Reliever' })).toContainText('Withheld')
  await expect(page.getByText('Clean Option', { exact: true })).toHaveCount(0)
  await expect(page.getByText('No verified season pitch measurements available.')).toBeVisible()
})

test('leaving a loading profile cancels the request and preserves the destination', async ({ page }) => {
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window)
    window.fetch = (input, options) => {
      if (String(input).endsWith('/api/bullpen/fatigue/101')) window.profileSignal = options.signal
      return fetch(input, options)
    }
  })
  let release
  const gate = new Promise(resolve => { release = resolve })
  await fixture(page, active, async route => {
    await gate
    await route.fulfill({ json: active }).catch(() => {})
  })
  try {
    await page.goto('/pitcher/101')
    await expect.poll(() => page.evaluate(() => window.profileSignal?.aborted)).toBe(false)
    await page.getByRole('link', { name: 'Methodology', exact: true }).first().click()
    await expect(page).toHaveURL(/methodology/)
    await expect.poll(() => page.evaluate(() => window.profileSignal?.aborted)).toBe(true)
    await expect(page.getByRole('heading', { name: 'Fixture Reliever' })).toHaveCount(0)
  } finally {
    release()
  }
})

// Public response for /pitcher/722 inspected December 9. Keep the fields exercised here.
test('offseason separates the club, roster, calculation and workload dates', async ({ page }) => {
  const recorded = {
    pitcher: { id: 722, full_name: 'Paul Blackburn', team_abbreviation: 'NYY', team_name: 'New York Yankees',
      team_assignment_updated_at: '2026-10-29T12:00:00', roster_status_updated_at: '2026-12-06T14:45:07.328705' },
    roster_status: { label: 'Active MLB' },
    arm_context: { mode: 'historical', days_rest: null },
    current_fatigue: { pitches_last_7_days: 0, appearances_last_7: 0, calculated_at: '2026-10-23T10:07:29.023688' },
    freshness: { data_through: '2026-10-28', product_current_date: '2026-12-09', is_current: false, is_stale: true,
      availability_reference_date: '2026-10-29', fail_closed: true },
    pitcher_labels: { read: { key: 'limited_read', label: 'Limited Read' }, role: { label: 'Role Unclear' } },
    last_workload_appearance: { game_date: '2026-10-07', pitches: 7 },
  }
  await fixture(page, recorded)
  await page.goto('/pitcher/722')
  const shell = page.locator('header').filter({ hasText: 'Paul Blackburn' })
  for (const text of ['Club as of 2026-10-29', 'Roster as of 2026-12-06', 'Recorded 2026-10-23',
    'Data through 2026-10-28', 'Withheld', 'Oct 7', '7 pitches']) await expect(shell).toContainText(text)
  await expect(shell.locator('dt').filter({ hasText: 'Days since last appearance' }).locator('..')).toContainText('—')
})

for (const [device, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
  test(`qualified Overview fits the ${device} viewport`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height })
    await fixture(page, active)
    await page.goto('/pitcher/101')
    await expect(page.getByRole('tab', { name: 'Overview' })).toBeVisible()
    await expect(page.getByText('Watch Arm', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Clean Option', { exact: true })).toBeVisible()
    await expect(page.getByText('Trusted Arm', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.screenshot({ path: testInfo.outputPath(`overview-${device}.png`), fullPage: true, animations: 'disabled' })
  })
}

test('represented roster day survives UTC midnight independently of baseball evidence', async ({ page }) => {
  await fixture(page, {
    ...active,
    pitcher: { ...active.pitcher, club_as_of: '2026-12-13', roster_as_of: '2026-12-13',
      team_assignment_updated_at: '2026-12-14T00:03:00Z', roster_status_updated_at: '2026-12-14T00:03:00Z' },
    arm_context: { mode: 'historical' },
    freshness: { ...active.freshness, product_current_date: '2026-12-13', data_through: '2026-10-28',
      availability_reference_date: '2026-10-29', fail_closed: true, is_current: false },
  })
  await page.goto('/pitcher/101')
  await expect(page.getByText('Club as of 2026-12-13')).toBeVisible()
  await expect(page.getByText('Roster as of 2026-12-13')).toBeVisible()
  await expect(page.getByText('Historical availability reference')).toBeVisible()
})

test('profile presents a dated age only for the represented identity or explicit research end', async ({ page }) => {
  await fixture(page, active, route => {
    const day = new URL(route.request().url()).searchParams.get('age_on')
    return route.fulfill({ json: { ...active, pitcher: {
      ...active.pitcher, age: day ? 30 : 32, age_as_of: day || '2026-12-16',
    } } })
  })
  await page.goto('/pitcher/101')
  await expect(page.getByText('Age 32 on 2026-12-16')).toBeVisible()
  await page.goto('/pitcher/101?tab=workload&workThrough=2025-10-09')
  await expect(page.getByText('Age 30 on 2025-10-09')).toBeVisible()
  await page.goto('/pitcher/101?tab=performance&perfSeason=2025')
  await expect(page.getByRole('heading', { name: 'Fixture Reliever' })).toBeVisible()
  await expect(page.locator('article header')).not.toContainText('Age 32')
})
