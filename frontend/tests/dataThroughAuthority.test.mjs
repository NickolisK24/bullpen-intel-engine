import { PUBLIC_TEAM_ABBREVIATIONS } from '../src/utils/publicRouteMetadata.js'
import assert from 'node:assert/strict'
import test, { after } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

import { makeBoard } from './fixtures/bullpenBoardFixtures.mjs'
import { makeComparison } from './fixtures/bullpenComparisonFixtures.mjs'
import { makeLeagueTeamStateListing } from './fixtures/leagueTeamStateListingFixtures.mjs'

const server = await createServer({
  root: process.cwd(),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
})

after(async () => {
  await server.close()
})

const { DashboardView } = await server.ssrLoadModule('/src/components/dashboard/Dashboard.jsx')
const { StoriesView } = await server.ssrLoadModule('/src/components/stories/Stories.jsx')
const { DataTrustView } = await server.ssrLoadModule('/src/components/trust/DataTrust.jsx')
const { default: BullpenBoardView } = await server.ssrLoadModule('/src/components/bullpen/board/BullpenBoardView.jsx')
const { default: BullpenComparisonView } = await server.ssrLoadModule('/src/components/bullpen/board/BullpenComparisonView.jsx')

const render = (element) => renderToStaticMarkup(
  React.createElement(MemoryRouter, null, element),
)

const fetchState = (data) => ({
  data,
  loading: false,
  error: null,
  staleWithError: false,
  refetch: () => {},
})

const servedFreshness = {
  data_through: '2026-06-16',
  latest_workload_date: '2026-06-16',
  last_successful_sync: '2026-06-17T11:42:26.740902',
  sync_status: 'success',
  is_current: true,
  is_stale: false,
  freshness_state: 'current',
  label: 'Current baseball data through 2026-06-16.',
  limitations: [],
}

const syncAhead = {
  status: 'success',
  last_sync: '2026-06-17T12:00:00',
  last_successful_sync: '2026-06-17T12:00:00',
  pitchers_updated: 428,
  data: {
    game_logs: 36000,
    latest_game_date: '2026-06-17',
    latest_workload_date: '2026-06-17',
    latest_fatigue_calculated_at: '2026-06-17T12:00:00',
  },
  freshness: {
    is_current: true,
    is_stale: false,
    freshness_state: 'current',
    label: 'Current baseball data through 2026-06-17.',
    limitations: [],
  },
}

const syncAheadIncomplete = {
  ...syncAhead,
  freshness: {
    is_current: false,
    is_stale: false,
    freshness_state: 'limited',
    label: 'Baseball data through 2026-06-17 is incomplete and is not publishable as current.',
    limitations: ['Missing completed-game coverage for the checked date.'],
    reason_codes: ['slate_log_coverage_incomplete'],
  },
}

const dashboard = {
  capability: 'bullpen_dashboard',
  context: makeBoard({
    cardsByStatus: {
      Available: [{ pitcher_id: 1, name: 'Clean Arm', availability_status: 'Available' }],
    },
    freshness: servedFreshness,
  }).context,
  roles: { order: [], counts: {}, total: 1 },
  freshness: servedFreshness,
  landscape: { teams_evaluated: 0, games: {}, constrained_bullpens: [], available_bullpens: [], monitoring_concentration: [] },
  four_beat_stories: { capability: 'four_beat_story_template_v1', enabled: true, items: [], fallback: 'No bullpen stories today.' },
}

const board = makeBoard({
  cardsByStatus: {
    Available: [{ pitcher_id: 2, name: 'Board Arm', availability_status: 'Available' }],
  },
  freshness: servedFreshness,
})

const comparison = makeComparison(
  {
    team: { team_id: 1, team_name: 'Aces', team_abbreviation: 'ACE' },
    counts: { Available: 2 },
    freshness: servedFreshness,
  },
  {
    team: { team_id: 2, team_name: 'Bears', team_abbreviation: 'BEA' },
    counts: { Available: 2 },
    freshness: servedFreshness,
  },
)

const expectedLine = 'Updated after completed games through Jun 16, 2026'
const syncAheadLine = 'Updated after completed games through Jun 17, 2026'
const todayExpectedLine = 'Data through Jun 16'
const todaySyncAheadLine = 'Data through Jun 17'

function assertUsesServedFreshness(surface, html) {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  assert.ok(text.includes(expectedLine), `${surface} did not show served freshness data-through`)
  assert.equal(text.includes(syncAheadLine), false, `${surface} leaked raw sync data-through`)
}

test('user-facing data-through surfaces use served freshness when sync is ahead of publish', () => {
  const surfaces = {
    'Data & Trust': render(React.createElement(DataTrustView, {
      backtest: fetchState(null),
      dashboard: fetchState(dashboard),
      overview: fetchState(null),
      sync: fetchState(syncAhead),
      v2BullpenState: fetchState(null),
      teamOperationsReadiness: fetchState(null),
    })),
    Dashboard: render(React.createElement(DashboardView, {
      data: dashboard,
      leagueTeamStates: makeLeagueTeamStateListing({ freshness: servedFreshness }),
    })),
    Stories: render(React.createElement(StoriesView, { dashboard })),
    Bullpen: render(React.createElement(BullpenBoardView, { board })),
    Comparison: render(React.createElement(BullpenComparisonView, { payload: comparison })),
  }

  for (const [surface, html] of Object.entries(surfaces)) {
    if (['Dashboard', 'Stories', 'Comparison'].includes(surface)) {
      assert.equal((html.match(/Data through/g) || []).length, 1, `${surface} did not render one authoritative freshness stamp`)
      if (surface !== 'Stories') {
        assert.equal(html.includes('Freshness: Current'), false, `${surface} used generic current freshness copy`)
      }
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
      assert.ok(text.includes(todayExpectedLine), `${surface} did not show served freshness data-through`)
      assert.equal(text.includes(todaySyncAheadLine), false, `${surface} leaked raw sync data-through`)
    } else {
      assertUsesServedFreshness(surface, html)
    }
  }
})

test('Data & Trust separates public data-through from a newer incomplete checked date', () => {
  const html = render(React.createElement(DataTrustView, {
    backtest: fetchState(null),
    dashboard: fetchState(dashboard),
    overview: fetchState(null),
    sync: fetchState(syncAheadIncomplete),
    v2BullpenState: fetchState(null),
    teamOperationsReadiness: fetchState(null),
  }))

  assert.ok(html.includes('June 16, 2026'), 'public data-through date was not rendered')
  assert.ok(html.includes('Current bullpen publication'))
  assert.ok(html.includes('Current'))
  assert.ok(html.includes('Current publication available'))
  assert.equal(html.includes('Baseball data through 2026-06-17 is incomplete and is not publishable as current.'), false)
  assert.equal(html.includes('Latest checked baseball date June 17, 2026 is not publishable yet.'), false)
})

test('Data & Trust treats publishable live dashboard freshness as current despite legacy incomplete fields', () => {
  const liveDashboardFreshness = {
    data_through: '2026-07-05',
    latest_workload_date: '2026-07-05',
    last_successful_sync: '2026-07-06T04:34:36.959321Z',
    sync_status: 'success',
    complete_enough_to_publish: true,
    validations_passed: true,
    is_current: false,
    is_stale: false,
    freshness_state: 'incomplete',
    label: 'Baseball data through 2026-07-05 is incomplete and is not publishable as current.',
    limitations: [
      'Scheduled games on this slate are not final yet.',
      'Slate completeness cannot be proven from stored coverage.',
      'Slate coverage validations did not pass.',
    ],
    reason_codes: ['scheduled_games_not_final', 'completeness_unknown', 'validations_failed'],
    slate_coverage: {
      complete_enough_to_publish: true,
      validations_passed: true,
      games_final: 15,
      games_fully_ingested: 15,
      games_incomplete: 0,
      reason_codes: ['slate_complete'],
    },
  }
  const html = render(React.createElement(DataTrustView, {
    backtest: fetchState(null),
    dashboard: fetchState({
      ...dashboard,
      freshness: liveDashboardFreshness,
    }),
    overview: fetchState(null),
    sync: fetchState({
      ...syncAhead,
      last_checked: '2026-07-06T05:25:31.750027Z',
      last_sync: '2026-07-06T05:25:31.750027Z',
      last_successful_sync: '2026-07-06T05:25:33.280226Z',
      data: {
        ...syncAhead.data,
        latest_game_date: '2026-07-05',
        latest_workload_date: '2026-07-05',
      },
      freshness: {
        is_current: true,
        is_stale: false,
        freshness_state: 'current',
        label: 'Current baseball data through 2026-07-05.',
        limitations: [],
        reason_codes: [],
      },
    }),
    v2BullpenState: fetchState(null),
    teamOperationsReadiness: fetchState(null),
  }))

  assert.ok(html.includes('July 5, 2026'), 'public data-through date was not rendered')
  assert.ok(html.includes('Current'))
  assert.ok(html.includes('Current publication available'))
  assert.equal(html.includes('Baseball data through 2026-07-05 is incomplete and is not publishable as current.'), false)
  assert.equal(html.includes('Slate coverage validations did not pass.'), false)
})

test('Data & Trust limited state still explains incomplete unpublished coverage', () => {
  const limitedFreshness = {
    data_through: '2026-06-17',
    latest_workload_date: '2026-06-17',
    last_successful_sync: '2026-06-17T11:42:26.740902',
    sync_status: 'success',
    is_current: false,
    is_stale: false,
    freshness_state: 'limited',
    label: 'Baseball data through 2026-06-17 is incomplete and is not publishable as current.',
    limitations: ['Missing completed-game coverage for the checked date.'],
    reason_codes: ['slate_log_coverage_incomplete'],
  }
  const html = render(React.createElement(DataTrustView, {
    backtest: fetchState(null),
    dashboard: fetchState({
      ...dashboard,
      freshness: limitedFreshness,
    }),
    overview: fetchState(null),
    sync: fetchState(syncAheadIncomplete),
    v2BullpenState: fetchState(null),
    teamOperationsReadiness: fetchState(null),
  }))

  assert.ok(html.includes('Partial publication'))
  assert.ok(html.includes('Coverage for the represented date is incomplete.'))
})

test('Data & Trust does not render sync failure details before publication authority resolves', () => {
  const rawException = 'PendingRollbackError: INSERT INTO public_dashboard_artifacts integrity_hash'
  const html = render(React.createElement(DataTrustView, {
    backtest: fetchState(null),
    dashboard: {
      data: null,
      loading: true,
      error: null,
      staleWithError: false,
      refetch: () => {},
    },
    sync: fetchState({
      status: 'failed',
      message: rawException,
      sync: { error_message: rawException, error_summary: rawException },
    }),
  }))

  assert.ok(html.includes('Checking publication'))
  assert.ok(html.includes('Processing failure reported'))
  assert.equal(html.includes('DATA STATUS: DATA UNAVAILABLE'), false)
  assert.equal(html.includes('Data Status:</span> Data Unavailable'), false)
  assert.equal(html.includes(rawException), false)
})

test('expired publication reports only the verified historical date', () => {
  function expired(history) {
    return render(React.createElement(DataTrustView, {
      dashboard: fetchState({
        status: 'snapshot_unavailable', reason: 'dashboard_snapshot_freshness_fail_closed',
        freshness: { is_current: false, fail_closed: true }, historical_workload: history,
      }),
      backtest: fetchState(null), sync: fetchState(null),
    }))
  }
  const html = expired({ snapshot_id: 5849, data_through: '2026-10-28' })
  assert.match(html, /October 28, 2026/)
  assert.match(html, /href="\/history\/team\/AZ"/)
  assert.doesNotMatch(html, /no data loaded|picture is current\./i)
  assert.match(expired(null), /Latest verified competitive-game date/)
  assert.match(expired(null), /October 28, 2026/)
  assert.doesNotMatch(expired(null), /Current publication available|No data loaded/i)
})

test('an unpublished Boston board preserves club selection and withholds current reads', async () => {
  const { default: TeamBoard } = await server.ssrLoadModule('/src/components/bullpen/board/TonightsBullpenBoard.jsx')
  const html = render(React.createElement(TeamBoard, {
    teams: { data: [{ team_id: 111, team_name: 'Boston Red Sox', team_abbreviation: 'BOS' }] },
    requestedTeam: 'BOS',
    teamBoardV2Payload: { status: 'snapshot_unavailable', publication_identity: null },
  }))
  assert.match(html, /Current bullpen availability is unavailable/)
  assert.match(html, /no current published Team Board for Boston Red Sox/)
  assert.match(html, /Select team for Team Board/)
  assert.doesNotMatch(html, /Something went wrong|Rested options/i)
})

test('every known club retains its own History link when its current board is withheld', async () => {
  const { default: TeamBoard } = await server.ssrLoadModule('/src/components/bullpen/board/TonightsBullpenBoard.jsx')
  const clubs = PUBLIC_TEAM_ABBREVIATIONS.map((abbr, index) => ({
    team_id: index + 1, team_abbreviation: abbr, team_name: abbr,
  }))
  assert.equal(clubs.length, 30)
  for (const team of clubs) {
    const html = render(React.createElement(TeamBoard, {
      teams: { data: clubs }, requestedTeam: String(team.team_id),
      teamBoardV2Payload: { status: 'snapshot_unavailable', publication_identity: null },
    }))
    assert.ok(html.includes(`href="/history/team/${team.team_abbreviation}"`), team.team_abbreviation)
    assert.match(html, /Current bullpen availability is unavailable/)
  }
})

test('publication failure and incomplete evidence stay visible independently of historical records', () => {
  for (const [reason, sync, expected] of [
    ['dashboard_snapshot_slate_coverage_incomplete', {}, 'Publication withheld for incomplete game evidence'],
    ['dashboard_snapshot_missing', {status:'failed',sync:{failed_stage:'dashboard_snapshot'}}, 'Latest publication attempt failed'],
  ]) {
    const html=render(React.createElement(DataTrustView,{
      dashboard:fetchState({status:'snapshot_unavailable',reason}),sync:fetchState(sync),
      archive:fetchState({contract:'team_archive_v1',coverage:{verified:1},rows:[{kind:'edition',href:'/share/a',revision:'a'.repeat(64)}]}),
    }))
    assert.ok(html.includes(expected))
    assert.ok(html.includes('Dated team editions available'))
    assert.ok(html.includes('Latest verified competitive-game date'))
  }
})
