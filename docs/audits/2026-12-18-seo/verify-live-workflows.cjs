// Run from frontend after promotion. Use the same Playwright installation as the browser suite.
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd()] }))
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { createHash } = require('node:crypto')
const { resolve } = require('node:path')

async function main() {
  const output = process.argv[2]
  assert.ok(output, 'Expected a JSON receipt path')
  const origin = 'https://baseballos.app'
  const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {})
  const rows = []
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 850 }, isMobile: width === 390 })
      await context.route('**/*', route =>
        ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort())
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      const row = { width, errors }
      rows.push(row)
      try {
        await page.goto(origin + '/team/SEA?utm_source=edition', { waitUntil: 'domcontentloaded' })
        const board = new URL(page.url())
        assert.equal(board.pathname, '/bullpen')
        assert.deepEqual(Object.fromEntries(board.searchParams), {
          view: 'board', team: 'SEA', source: 'share', utm_source: 'edition'
        })
        await page.getByRole('heading', { name: /Seattle Mariners pitching staff/i }).waitFor()
        await page.locator('p').filter({ hasText: 'Latest reviewed roster observation' }).first().waitFor()
        const disclosure = page.locator('summary').filter({ hasText: 'Documented personnel moves' })
        await disclosure.focus()
        await disclosure.press('Enter')
        assert.ok(await disclosure.evaluate(node => node.parentElement.open))
        row.board = board.pathname + board.search
        row.personnelOpenedByKeyboard = true

        await page.goto(origin + '/pitcher/716?tab=workload&workThrough=2026-08-25', { waitUntil: 'domcontentloaded' })
        await page.getByRole('heading', { level: 1, name: 'Fernando Cruz' }).waitFor()
        await page.locator('p').filter({ hasText: '2026-08-12 – 2026-08-25' }).first().waitFor()
        await page.locator('dd').filter({ hasText: 'distinct pitching days' }).first().waitFor()
        row.workloadTab = await page.getByRole('tab', { selected: true }).innerText()
        await page.getByRole('tab', { name: 'Game Log', exact: true }).click()
        await page.getByRole('tab', { name: 'Game Log', selected: true }).waitFor()
        row.gameLogOpened = true

        await page.goto(origin + '/history/team/SEA', { waitUntil: 'domcontentloaded' })
        await page.getByRole('button', { name: 'Published Editions', exact: true }).click()
        const link = page.getByRole('link', { name: /^Open edition / }).first()
        await link.waitFor()
        const edition = new URL(await link.getAttribute('href'), origin)
        assert.equal(edition.origin, origin)
        assert.match(edition.pathname, /^\/share\/[a-zA-Z0-9_-]+\/?$/)
        const response = await context.request.get(edition.href)
        assert.ok(response.ok())
        const body = await response.body()
        const source = await fs.readFile(resolve('public', '.' + edition.pathname, 'index.html'))
        assert.ok(body.equals(source))
        row.edition = edition.pathname
        row.editionSha256 = createHash('sha256').update(body).digest('hex')
        assert.deepEqual(errors, [])
        row.passed = true
      } catch (error) {
        row.failure = String(error)
        row.passed = false
      } finally {
        await context.close()
      }
    }
  } finally {
    await browser.close()
  }
  const passed = rows.length === 2 && rows.every(row => row.passed)
  await fs.writeFile(output, JSON.stringify({ origin, checkedAt: new Date().toISOString(), rows, passed }, null, 2) + '\n')
  assert.ok(passed, 'See workflow receipt')
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
