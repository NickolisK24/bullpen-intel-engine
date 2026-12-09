# PP-01 · Persistent pitcher profile and Overview

## Release compatibility

The December 9, 2026 production inspection identified Vercel frontend revision `eaf20df8a7a1a0db65f81ccc387fb25faed75269`. PP-01 branches from that commit. Render reported `300e846642b5644a133bfd904ce3caf7d74247fc` for both the API and writer. The two releases have independent deployment histories. This package changes frontend code and tests only.

## Product behavior

The persistent shell resolves identity, club and official roster context from the pitcher response. It distinguishes club assignment date, roster observation date, workload calculation date, represented baseball date and availability reference date. It presents approved role and workload labels separately. Missing data stays unavailable. A known zero pitch count remains zero. The profile omits a headshot and separate parent organization because the inspected contract supplies neither a qualified image nor a distinct organization field.

Overview uses the existing availability summary and explanation, recent work, workload patterns, deployment evidence, season pitch characteristics, performance windows and weekly publication citations. The chart displays the server's dated outings. It supplies no rest markers for unrepresented dates. The backend owns the denominators, qualified samples and governed labels. The archive remains on demand and preserves the selected week when collapsed.

## Module integration

`/pitcher/{id}` and `?tab=overview` resolve to the same profile. The module registry in `PitcherDetail.jsx` reserves six stable slots. Only published components appear in the keyboard-accessible tab list. An unknown or unpublished tab opens Overview. Query changes preserve the pitcher shell and its fetch. A different pitcher ID creates a new request scope. The page continues to use the existing cancellation and late-response guard.

For PP-02, register a lazy component in its existing slot and put its bounded reader inside that component. Pass the pitcher ID and the applicable publication identity from the data contract. A represented date alone does not identify an immutable publication. The future appearance ledger can serve multiple selected modules without placing any ledger query in this shell.

## Original PP-01 request comparison

Chromium loaded the locally built production frontend and PP-01 against the same saved December 9 public responses for Paul Blackburn, pitcher 722. Measurements count uncompressed JSON body bytes for pitcher API requests only.

| Interaction | Production frontend baseline | PP-01 |
| --- | ---: | ---: |
| Initial profile | 2 requests, 34,874 bytes | 1 request, 34,473 bytes |
| Profile after opening weekly publication history | 2 requests, 34,874 bytes | 2 requests, 34,874 bytes |

For a cold asset load, local builds grew from 208,093 to 210,005 bytes for the gzipped main JavaScript and from 11,938 to 12,053 bytes for the gzipped CSS (gzip level 6 on both builds). This adds 2,027 compressed bytes across those two assets. API body figures above use a different, uncompressed measure.

The profile response itself is identical. PP-01 defers the 401-byte archive read. The shared composite still contains the existing server-side sections. These measurements do not quantify production latency, database execution time or infrastructure savings.

## Pre-deployment visual refinement

The comparison baseline is the accepted PP-01 commit `065007171c779ca92e4c2ae3f10fee5edafe541a`. The updated screenshots below use the same inputs and viewports as the original captures.

| Measure | Accepted PP-01 | Refined |
| --- | ---: | ---: |
| Full page height, 1440 px desktop | 2,446 px | 1,956 px |
| Full page height, 390 px mobile | 4,064 px | 3,283 px |
| Initial pitcher reads / uncompressed bytes, December 9 replay | 1 / 34,473 | 1 / 34,473 |
| Cumulative reads / bytes after opening that week's archive | 2 / 34,874 | 2 / 34,874 |
| Main JavaScript, gzip level 6 | 210,005 bytes | 210,609 bytes |
| Main CSS, gzip level 6 | 12,053 bytes | 12,183 bytes |

Four summary cells separate the governed read, observed role, recorded seven-day work and last appearance. Independent dashboard columns follow the content height. When performance is unavailable, the desktop layout uses the space underneath for source dates and limitations. The chart has a zero-based pitch axis and labels each recorded outing. Dense samples scroll within the chart. Performance denominators remain accessible in a local disclosure. The mobile and desktop captures measure the entire page, including the global footer.

## Review evidence

| Capture | Input and viewport |
| --- | --- |
| [Desktop Overview](overview-desktop.png) | Contract-shaped competitive-season fixture, 1440 × 1000 viewport, full page |
| [Mobile Overview](overview-mobile.png) | Same fixture, 390 × 844 viewport, full page |
| [Offseason desktop](offseason-desktop.png) | Local replay of the December 9 production response, 1440 × 1000 viewport |

The competitive fixture exercises three outings, 44 pitches, nine recorded outs and qualified period metrics. The offseason replay shows a December 6 roster observation, workload counts calculated October 23, data through October 28 and a withheld current read. Positive competitive-season rendering was verified locally.

## Files in this package

| Area | Files |
| --- | --- |
| Route, module host and persistent shell | `PitcherPage.jsx`, `PitcherDetail.jsx`, `PitcherProfileShell.jsx` |
| Overview and evidence panels | `PitcherOverview.jsx`, `PitcherTrends.jsx`, `PitcherPerformanceHistory.jsx`, `RecentWorkPanel.jsx` |
| Browser coverage | `frontend/tests/browser/pitcherProfile.spec.mjs` |
| Existing frontend regression guards | `explanationSurface.test.mjs`, `navigationRoutes.test.mjs`, `phaseALaunchProtection.test.mjs`, `pitcherDetailWorkloadNulls.test.mjs`, `pitcherObservedDeployment.test.mjs`, `pitcherWorkloadPatterns.test.mjs`, `playerDetailAvailabilityConsistency.test.mjs`, `recentWorkPanel.test.mjs` |
| Founder review | This report and the three linked screenshots |

## Verification

- Frontend regression suite: `cd frontend && npm test`.
- Browser journeys and accessibility: `cd frontend && npm run test:browser`. The PP-01 spec covers direct entry, tab URL history and persistent identity, keyboard selection, retry, section-level unavailability, request cancellation on departure, archive reads, offseason dates and desktop/mobile layout.
- Backend contract regressions ran against temporary local PostgreSQL databases. At the application baseline, the performance/history, public recent-work and pitcher-role suites passed (64 tests). Against the deployed API revision, those suites and pitcher-public-label tests passed (80 tests).
- Production frontend build and `git diff --check` passed. The existing Vite main-chunk size warning remains.

## Production closeout · December 9, 2026

GitHub merged the approved frontend head `68d0f7cb3d8c1813aa4b5d14680d844154be545a` at 17:50:24 UTC. The resulting production revision is **`96af8142ebce57a8c2337a1414659cc43f739a3f`**. Its Git tree matches the approved head. The 23-file release diff consists of 10 pitcher frontend components, nine frontend test files and four PP-01 review files. The previous production revision was `eaf20df8a7a1a0db65f81ccc387fb25faed75269`. [Release PR #1032](https://github.com/NickolisK24/bullpen-intel-engine/pull/1032)

Both the branch and pull-request CI workflows succeeded before merge, including the four isolated PostgreSQL shards, migration test, collection accounting, dependency audit, frontend tests and browser quality. GitHub reported 20 successful checks including Vercel, and one skipped optional Supabase Preview. [Branch CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48363066037) · [PR CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48363121915)

Vercel resolved the public alias `baseballos.app` to production deployment `dpl_3Xj3cf2XvK4Yyz1URVo48QGuo8cQ`, READY at the merge SHA. GitHub independently reported a successful Vercel deployment on that commit. [Vercel deployment](https://vercel.com/nickolisk24s-projects/baseballos/3Xj3cf2XvK4Yyz1URVo48QGuo8cQ)

| Live Chromium check | Desktop, 1440 × 1000 | Mobile, 390 × 844 |
| --- | --- | --- |
| Direct entry, HTTP 200 | [Paul Blackburn · 722](https://baseballos.app/pitcher/722) | [Aroldis Chapman · 78](https://baseballos.app/pitcher/78) |
| Team Board handoff | NYY, board heading rendered | BOS, board heading rendered |
| Official roster as of | December 6 | December 6 |
| Seven-day counts recorded | October 23 | October 14 |
| Baseball data through | October 28 | October 28 |
| Current arm read / days since last appearance | Withheld / — | Withheld / — |
| Screenshot | [Desktop](offseason-desktop.png) | [Mobile](production-mobile.png) |

Both fresh browser sessions loaded Overview as the only published tab with one initial pitcher GET. Keyboard selection, Back and Forward retained the same header DOM node and request count. Opening the archive added one successful publication-history GET. Collapsing and reopening it reused the response. Both layouts fit the viewport, and both journeys completed with zero uncaught page errors or observed API error responses. The screenshots were visually reviewed. The fresh desktop capture matched the existing offseason image byte for byte.

All profile and archive responses came from production. The browser harness suppressed page-view telemetry POSTs to keep verification read-only. The production observations establish offseason behavior. Positive competitive-season rendering remains covered by the qualified fixture.

Render reported the same live deployment IDs and release SHA before and after the frontend release. The API remained at `dep-dcbkdijrjlhs73fts9k0` and the Continuous Updates writer at `dep-dcbkdiuk1f9s738nib5g`, both on `300e846642b5644a133bfd904ce3caf7d74247fc`. Both services point to the private Sync V3 execution repository with automatic deployment off. No backend release, database operation, acquisition or sync change was performed for PP-01. [API](https://dashboard.render.com/web/srv-d7qp8na8qa3s73d149sg) · [Writer](https://dashboard.render.com/cron/crn-daaer0e7bikc7388ghag)

All nine post-merge CI jobs also passed on the deployed revision. After CI completed, the public alias still resolved to the same Vercel deployment, and Render still reported both original deployment IDs live. [Post-merge CI](https://github.com/NickolisK24/bullpen-intel-engine/actions/runs/48366531804)
