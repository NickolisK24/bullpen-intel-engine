import { expect, test } from '@playwright/test'
import { pitcherPayload } from './fixtures.mjs'

// Browser contract fixtures. Retained evidence is exercised in the private PostgreSQL suite.
const base = {
  pitcher_id: 477,
  page: 1,
  page_size: 20,
  n: 1,
  first: '2026-09-14',
  latest: '2026-09-14',
  years: [2026],
}
const retained = {
  ...base,
  selection: 'a'.repeat(64),
  exportable: 0,
  records: [
    { id: 't-test', category: 'Optioned', family: 'Transaction', represented: base.latest, details: {} },
  ],
}
const edition = {
  ...base,
  selection: 'b'.repeat(64),
  exportable: 1,
  records: [
    {
      id: 'p-test',
      family: 'Publication',
      category: 'Team bullpen edition',
      represented: base.latest,
      details: { edition: 'Team update' },
    },
  ],
}
for (const width of [390, 1440]) {
  test(`historical selection, deep link and CSV download at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const requests = []
    await page.route('**/api/**', async (route) => {
      const url = new URL(route.request().url())
      if (url.pathname.endsWith('/fatigue/477')) {
        return route.fulfill({
          json: { ...pitcherPayload, pitcher: { id: 477, full_name: 'Spencer Bivens' } },
        })
      }
      if (url.pathname.includes('/477/history')) {
        requests.push(route.request())
        if (url.pathname.endsWith('.csv'))
          return route.fulfill({
            contentType: 'text/csv',
            body: 'record_id\r\n' + edition.records[0].id + '\r\n',
          })
        return route.fulfill({ json: url.searchParams.get('view') === 'publications' ? edition : retained })
      }
      return route.fulfill({ json: {} })
    })
    await page.goto('/pitcher/477')
    await expect(page.getByRole('tab', { name: 'History & Evidence' })).toBeVisible()
    expect(requests).toHaveLength(0)
    await page.goto('/pitcher/477?tab=history&history_view=transactions')
    await expect(page.getByText('1 matching')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Download CSV' })).toHaveCount(0)
    await expect(page.getByText('Any date')).toHaveCount(2)
    await page.getByRole('button', { name: 'Published Intelligence', exact: true }).click()
    await page.getByLabel('Select ' + edition.records[0].id, { exact: true }).check()
    await page.getByLabel('CSV population').selectOption('selected')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download CSV' }).click()
    expect((await download).suggestedFilename()).toBe('pitcher_477_publications_editions_all.csv')
    expect(requests.at(-1).method()).toBe('POST')
    const csv = new URLSearchParams(requests.at(-1).postData())
    expect(csv.get('selection')).toBe(edition.selection)
    expect(csv.get('ids')).toBe(edition.records[0].id)
    expect(csv.get('dataset')).toBe('editions')
    await page.getByLabel('Search records').fill('943406')
    await page.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(page).toHaveURL(/history_q=943406/)
    await page.goBack()
    await expect(page.getByLabel('Search records')).toHaveValue('')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
