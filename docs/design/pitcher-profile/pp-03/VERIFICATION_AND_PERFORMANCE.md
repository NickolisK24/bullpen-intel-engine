# PP-03 verification and performance

## Production baseline and recovered appearances

The production Vercel alias and both Render revisions were checked independently before implementation. The new endpoint was exercised on isolated PostgreSQL. A bounded read of the **existing production PP-02 API** for pitcher 722, team 147, 30 days through 2025-09-27 returned the following six game keys. In this sample the earlier census had withheld finality before historical repair.

| Official game | Pitches | Outs |
|---|---:|---:|
| 776162 | 26 | 6 |
| 776199 | 10 | 3 |
| 776278 | 26 | 6 |
| 776330 | 16 | 3 |
| 776398 | 36 | 6 |
| 776489 | 30 | 6 |

The local PP-03 read against the retained repair witness reproduced all six, 144 pitches, 30 outs and 10.0 innings. The reduced historical witness omits BF measurements, so its BF total is null. A separate bounded production query found zero populated game-log leverage values and zero PBP processing markers for these six keys. Other pitchers, dates and source families can have different coverage.

## Local regression and behavioral checks

| Exact-commit run | Result |
|---|---|
| Private PostgreSQL workload, PP-02, game finality, team attribution, deployment, movement, workload recovery, performance, role and freeze suites | 262 passed, zero skipped |
| Application frontend regression suite | 1,337 passed, zero skipped |
| Chromium production-build browser suite | 110 passed |
| Vite production build and branch whitespace checks | Passed |

The private release target uses release/dec6-offseason. Two legacy branch guards expect an origin/main comparison. The final isolated test checkout mapped that comparison ref to the independently fetched real integration commit 44c1772611118d5cd68415b934cc79c46b65d6c8 and exercised the exact five-file private diff. The checks themselves were unchanged.

* PostgreSQL fixtures cover all five inclusive windows, official game keys on shared dates, relief versus all appearances, traded and unresolved clubs, positive-pitch zero-out appearances, placeholders, missing BF and pitches, a known zero, partial pitching-line receipts, unsettled games, linked resumptions and postseason separation. Comparisons to PP-02 use its full qualified denominator.
* Tests exercise four-out and 25-pitch boundaries, distinct-day runs, the terminal three-in-four and four-in-six patterns, same-day and intervening-date intervals, positive work with incomplete measurements and the lack of daily nonappearance proof. Full-window inherited-runner totals require matching, consistent per-game receipts. Conflicting or absent runner inputs withhold the result.
* PostgreSQL play fixtures cover prior score, single and disjoint stints, incomplete markers and exact leverage boundaries. Adjacent seven-day relief samples with qualified movement return the existing classifier’s public statement and denominators. Sparse samples and missing dimensions retain their unavailable state. Correcting the underlying facts changes the analytical identity.
* Chromium covers Overview, keyboard tab selection, direct tab URLs, Back/Forward, persistent shell DOM identity, no analytical preload, filter changes, deep-linked recovered appearances, request cancellation, pending-state retry, mobile overflow and the offseason empty state. The competitive tab panel also passed its automated WCAG A/AA scan. The existing site-wide browser suite exercises the other public surfaces.
* The initial draft browser run exposed an ambiguous test locator shared by Overview and the new tab. The assertion now waits for the actual selected window and its six chart observations. Screenshots were captured from the production build and inspected at desktop and mobile sizes.

## Requests and build size

Counts below refer to pitcher data GETs in Chromium. Global static files and telemetry are outside this denominator.

| Action | Profile requests | Analytical requests |
|---|---:|---:|
| Open Overview | 1 | 0 |
| Select Workload & Deployment | 0 additional | 1 |
| Change the window | 0 additional | 1 |
| Restore the earlier window with Back | 0 additional | 1 bounded reread |

Overview downloaded no Workload module chunk. On direct analytical entry the existing shell resolves the pitcher and evidence context, then the selected module loads. Requests use the existing cancellation signal and stale-response guard. Post-qualification filters never change the persistent header.

| Vite production asset | Baseline gzip | PP-03 gzip | Difference |
|---|---:|---:|---:|
| Main JS | 210.97 kB | 211.67 kB | +0.70 kB |
| Main CSS | 12.20 kB | 12.27 kB | +0.07 kB |
| Optional Workload JS | — | 4.52 kB | Loaded on selection |

Baseline main JS was 763.31 kB raw. PP-03 main JS is 765,382 bytes, main CSS 65,357 bytes and the deferred module 12,710 bytes. The build retains the pre-existing main-chunk warning.

## Bounded database measurements

Measured with the Flask test client and local PostgreSQL on December 9. Each row is a complete request median after one warm-up and ten measured requests. SQL time is one subsequent EXPLAIN ANALYZE of the population statement. Bytes are the uncompressed JSON response. Other tests were running on the workstation. The retained witness databases were copied locally for testing and given empty PBP relations matching the existing schema. The separately seeded competitive fixture exercises the positive PBP path.

| Pitcher / represented scope | Route | Qualified | Queries | Bytes | Request median | Population SQL |
|---|---|---:|---:|---:|---:|---:|
| 722 · NYY · 30 days to 2025-09-27 | PP-02 appearances | 6 | 2 | 4,455 | 9.04 ms | 1.39 ms |
| Same | PP-03 workload | 6 | 2 | 3,262 | 11.42 ms | 1.98 ms |
| 78 · 14 days to 2026-09-02 | PP-02 appearances | 4 | 2 | 3,377 | 10.72 ms | 3.86 ms |
| Same | PP-03 workload | 4 | 2 | 3,084 | 11.18 ms | 3.21 ms |
| 722 · 14 days to 2026-10-28 | PP-02 appearances | 0 | 2 | 995 | 9.26 ms | 1.14 ms |
| Same | PP-03 workload | 0 | 2 | 2,008 | 10.34 ms | 0.88 ms |

The positive competitive fixture also measured the complete entry-evidence path. At 14 days it returned six outings in 3,503 bytes with a 9.81 ms request median and 2.86 ms population SQL. Switching to three days returned two outings in 2,129 bytes with an 8.48 ms request median and 1.24 ms population SQL. Both used two queries.

The explicit-date path used one pitcher identity query and one bounded population statement. Omitting the end and season, or requesting a publication anchor, adds the existing two-column anchor lookup. SQL filters one pitcher/date interval before the game-side, processing, receipt and entry joins. The number of application-to-database queries is independent of appearance count. These samples do not establish live PP-03 latency, unobserved field coverage, or competitive-season production delivery.

## Visual evidence

[Desktop competitive window](desktop.png) · [Mobile competitive window](mobile.png) · [Offseason response replay](offseason.png)

Competitive screenshots use the established fixture pitcher with selected September game lines and normalized entry evidence processed by the actual new PostgreSQL reader. The offseason shell replays the relevant fields from the December 9 production fatigue response for Paul Blackburn, including his October 28 cutoff, October 29 availability reference and withheld read. Its tab response is from the local analytical endpoint for the same pitcher and represented window. A selected historical workload never updates the current roster or arm classification.
