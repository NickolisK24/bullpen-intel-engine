# PP-05 verification and performance

## Environment and regression results

The local API candidate was exercised against isolated PostgreSQL fixtures and, separately, through a read-only connection for three bounded retained pitcher selections. Existing deployed PP-02/PP-04 HTTP responses were used for parity. The PP-05 API and frontend have not been deployed. Screenshots show the local production build with retained-data response replays.

| Check | Result |
|---|---|
| Private backend | 80 passed, including a local 60-appearance timing harness, ledger/workload/filter/Game Log regressions, individual and team performance, V3 component calculations and public recent work |
| Frontend unit regression suite | 1,337 passed |
| Full Chromium regression run | 124 passed; a subsequent focused run covered the final tab and Game Log including the additional Blackburn offseason case, 10 passed |
| WebKit | 6 passed on the final targeted run, including native date centering, mobile/desktop Performance, Back/Forward, cancellation and offseason context |
| Vite production build | Passed. Performance module 10,737 bytes raw / 4,054 gzip; shared catalog controls 4,165 / 2,039. The build retains the existing main-chunk size advisory. |
| Mobile | Tested at 390 CSS pixels. Table overflow is locally scrollable. The document fit the viewport. The Performance date control's bright glyphs were 0.5 pixel from its screenshot center in WebKit. Physical Safari hardware was outside the sample. |

## Independent calculations and edge cases

A hand-checked two-appearance doubleheader included one positive-pitch, zero-out outing. The pooled line had six outs, two ER, four hits, one BB, three K, one HR and 11 BF. It yielded ERA 9.00, WHIP 2.50, K% 27.27, BB% 9.09, K−BB% 18.18, K/9 13.50, BB/9 4.50 and HR/9 4.50. Two inherited and one scored yielded one stranded and 50.00% for each outcome. A source disagreement withheld ERA while preserving WHIP. Zero inherited retained its zero with undefined percentages.

Independent fixtures exercised missing ER, BB, K, BF and HR, impossible K+BB counts, positive work at zero outs, placeholders, mixed roles, historical team filters, partial receipts, regular/postseason separation, inclusive dates, same-day identity order and last-N versus calendar windows. A 32-outing baseline exceeded one default Game Log page. The final three-outing window pooled one out and two hits to produce WHIP 6.00. One corrected line changed the expected selection fingerprint and returned 409 on a stale read. The shared selector suite also exercised suspended/resumed exclusions, historical conflicts, missing attribution and bounded pagination. Unsupported statistical projections and invalid rolling windows returned 400.

## Historical and offseason witnesses

| Sample | Recorded result |
|---|---|
| Jesse Chavez · ATL · 2024 regular season | Catalog displayed complete through September 17. The 46 qualified appearances include recovered game 744807. Baseline 190 outs, 63.1 IP, 1,044 pitches, 264 BF and WHIP 1.25. Last five outings had six hits plus walks over 23 outs, WHIP 0.78, or −0.47 from baseline. Last 14 calendar days selected four outings, six hits plus walks over 20 outs, WHIP 0.90. |
| Metric-specific partial evidence | Chavez had zero qualified ERA receipts for these 46 outings and full WHIP coverage. Venue splits reported independent WHIPs of 1.21 away and 1.30 home. The runner module showed its own 0/46 receipt coverage. |
| Paul Blackburn · 2026 postseason | Four qualified outings, 18 outs, WHIP 0.33 and a season completeness label of unverified. The current shell retained its offseason withholding while the selected historical facts rendered. |
| Paul Blackburn · 2025 Mets relief | Three qualifying outings. The candidate's field counts matched the live PP-02 club-and-role selection. |
| Aroldis Chapman · 2026 regular season | 53 qualified outings, 155 outs and WHIP 1.12. Missing official component evidence withheld other rates. |

For Chavez, Blackburn postseason and Chapman, the live public ledger's full-population counts, recorded outs and field-specific known counts matched the local candidate. These comparisons use recorded facts under the new analytical method. They do not certify immutable historical statistical publications.

## Request and query measurements

Overview made one profile request and zero Performance requests. Direct tab selection added one appearance-filter catalog request and one performance read. Changing the comparison made one new analytical request while retaining the catalog and shell. Delaying a pending read in the browser harness confirmed abort on navigation. Chromium and WebKit verified return navigation and metric display after changing comparison windows.

Local PostgreSQL, 60 seeded appearances, five serial requests per mode. Times are medians in milliseconds. SQL time sums the two database statement durations; request time includes server calculation and serialization.

| Mode | Statements | SQL ms | Request ms | JSON bytes |
|---|---:|---:|---:|---:|
| Season with last-five comparison | 2 | 20.01 | 33.61 | 10,563 |
| Season with last-14-day comparison | 2 | 14.23 | 25.16 | 10,576 |
| Opponent split | 2 | 19.91 | 33.14 | 10,576 |

The retained-data candidate reads returned 10,138 bytes for Chavez, 5,232 for Blackburn postseason and 10,951 for Chapman. The multi-opponent Chavez projection returned 33,882 bytes. Each explicit-season read used two SQL statements. There were zero pitch-event or play-body requests. Event-dependent splits remain deferred. These are candidate measurements rather than estimates of live Render latency.

[Desktop historical selection](desktop.png) · [Mobile historical selection](mobile.png) · [Offseason shell with recorded postseason performance](offseason-blackburn.png)
