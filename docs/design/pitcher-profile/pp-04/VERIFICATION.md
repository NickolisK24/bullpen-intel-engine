# Verification and performance

## Regression results

| Environment | Result |
|---|---|
| Disposable PostgreSQL | 91 repository regressions passed across pitcher appearance ledger, pitcher-season coverage, appearance team authority and PBP foundation. A separate 60-outing timing case also passed. |
| Frontend Node suite | 1,337 passed. |
| Chromium | 22 profile, Workload and Game Log tests passed. The three Game Log cases also passed on the final screenshot build. |
| WebKit | Three targeted tests passed across Game Log, mobile historical selection and the native date glyph centering regression. This was desktop WebKit with viewport emulation. |
| Vite production build | Passed. The independent Game Log chunk was 15.87 kB, 5.89 kB gzip. |

PostgreSQL tests exercise the five workload windows, postseason boundaries, traded and unresolved clubs, doubles on the same baseball date, positive-pitch zero-out work, placeholders, session exclusions, corrected rows, incomplete lines, scope and date validation, filtered counts beyond page one, both sort directions and continuation conflicts. New detail tests reject an out-of-selection game, preserve unknown/zero coordinates, omit a superseded pitch, count the measured velocity denominator independently and reject a changed pitch fingerprint. Missing evidence withholds the affected sequence while preserving the appearance.

Browser checks verify one initial pitcher request, persistent header identity, tab keyboard navigation, Back/Forward, date bounds, unsupported direct URLs, retry after HTTP 409, and cancellation of an outstanding game read when leaving the tab. Browser tests intercept the API. Two fixtures replay actual recorded examples, with an offseason shell. These are local candidate UI captures, not screenshots of a deployed PP-04 feature.

## Bounded request behavior

Overview issued one profile request and zero Game Log requests. Opening Game Log issued one filter request and one first-page request. A page turn issued one ledger request. Expanding a row issued one selected-game request. Selecting batter or pitch sequence issued one additional request for that section. Opening Evidence reused the loaded detail. Changing dates or historical club restarts the ledger, while changing competition or appearance scope also refreshes the catalog. The public API sends no-store headers for these mutable reads. There is no full-career pitch download.

| Disposable PostgreSQL case | SQL statements | Response bytes | Median local HTTP handler time |
|---|---:|---:|---:|
| First page, 25 of 60 qualified games | 2 | 15,135 | 14.64 ms |
| Second page, same selection | 2 | 15,144 | 13.25 ms |
| One game without detailed tracking | 4 | 1,002 | 19.88 ms |

Each timing is the median of five Flask test-client calls including serialization. Counted SQL statements are queries executed by the application. The measurements exclude browser/network time and do not establish production latency or monthly usage.

## Read-only comparisons with retained production data

The candidate reader ran locally using a database connection restricted to read-only transactions. Two bounded season queries returned exactly the same appearance rows and selection identities as the deployed PP-02 HTTP endpoint. The protected detail/sequence extensions ran locally against that data. The samples required no provider requests.

| Pitcher and selection | Read | SQL statements | Response bytes | Observed local-to-database handler time |
|---|---|---:|---:|---:|
| Paul Blackburn, 2026 postseason | Ledger | 2 | 3,850 | 101 ms |
| Blackburn, game 849838 | Expanded appearance | 6 | 1,293 | 198 ms |
| Same game | Batter sequence | 7 | 1,883 | 195 ms |
| Same game | Pitch sequence | 6 | 2,551 | 176 ms |
| Pitcher 1434, 2024 regular season | Ledger | 2 | 17,301 | 146 ms |
| Newly recovered game 744807 | Expanded appearance | 4 | 1,083 | 160 ms |

The first example reconciled seven pitches to the official line. Four cutters, two curveballs and one sinker accounted for the full outing. All seven had paired plate coordinates. The second example recovered Atlanta's September 10 road appearance against Washington with nine outs, 39 pitches and ten batters faced. Its processing checkpoint and detailed sequences remain unverified. The source for its recovered identity is the per-appearance journal at private documentation commit `a27754de6ca91e720dea56a469176dde28d4dffb`.

[Desktop expanded appearance](desktop-expanded.png) · [Measured pitch sequence](qualified-pitches.png) · [Mobile recovered appearance with incomplete detail](mobile-historical.png)

## Release limits

Production baseline verification was read-only. Remote release CI, production PP-04 end-to-end behavior, physical iPhone interaction and billed production egress remain unmeasured. Existing infrastructure and the approved monthly planning allowance remain sufficient for review without a spending change. Use staged API-first release verification to measure actual traffic if deployment is authorized.
