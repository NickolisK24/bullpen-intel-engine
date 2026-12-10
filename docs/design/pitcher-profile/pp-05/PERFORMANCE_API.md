# Performance API and filter contract

`GET /api/bullpen/pitchers/{internalId}/performance` returns a descriptive read of mutable recorded game facts. The public PP-03 appearance-filter catalog independently supplies season receipts, qualified historical club choices and game-date boundaries. The catalog's complete-through label applies to appearances in its represented season and competition. Whole-postseason and combined completeness audit findings do not create positive public coverage labels.

| Query parameter | Semantics |
|---|---|
| season | Optional evidence-backed season in the UI. API validation reuses PP-02. A season without dates covers Jan 1–Dec 31. |
| from, through | Inclusive official baseball dates. A request must represent one calendar season and at most 366 inclusive dates. Without dates or season, PP-02 uses its last published baseball-date anchor and trailing 30 calendar dates. A default crossing Jan 1 requires explicit dates. |
| competition | competitive (default), regular or postseason. Postseason includes F/D/L/W. |
| scope | all (default) or relief. Unknown roles remain in eligible all-appearance reads. Relief requires confirmed relief qualification. |
| team_id | Optional positive MLB club ID. Only resolved appearance-time attribution matches. All-club samples may retain otherwise qualified unresolved appearances. |
| comparison | last5 (default), last10, last20, days7, days14 or days30. Count windows take the last N qualifying identities within the baseline. Day windows end on the requested through date and clip to the baseline start. |
| metric | whip (default), era, k_percent, bb_percent, k_bb_percent, k9, bb9 or hr9. Selects the trend and displayed split rate. |
| rolling | 3, 5 (default) or 10 complete appearance positions per rolling observation. |
| split | venue (default), club, opponent, competition or role. Unknown grouping keys remain visible. |
| selection_id | Optional expected analytical evidence fingerprint. An incompatible fingerprint returns 409. |

The UI uses the latest qualified season in the selected competition and scope, starts with all clubs, and bounds the initial dates to that pitcher's observations. By date starts with up to 30 calendar dates. The baseline always retains the selected historical filters. Changing the comparison affects the recent sample. Both sets of counts and rates are returned together. Recent evidence ending before the requested cutoff retains its actual first and last appearance dates in the response.

The route remains `/pitcher/{id}?tab=performance`. Parameters use the existing pitcher-profile query convention with the prefix `perf` and keys Season, Competition, Scope, Club, From, Through, Comparison, Metric, Rolling and Split. Invalid analytical options or out-of-bounds historical UI selections offer reset. Filter changes push browser history entries. Leaving the tab cancels its reader.

## Response

- **Context.** method, context, pitcher, filters and selection_id describe the reconstruction. The performance fingerprint covers method, PP-02 filters, pitcher identity, ordered lines and the supporting receipt inputs. It belongs to this analytical projection. PP-02 ledger cursors use their own fingerprints. A single repeatable-read database transaction resolves identity and the entire qualified population. An observed input correction changes the analytical fingerprint. Responses use the existing no-store policy.
- **Baseline and recent.** Each contains appearances, starts, known_roles, pitching_days, innings, actual first/last dates, totals, known input counts and rates. Known field counts describe the complete selected population. Each rate carries value, numerator before scaling, denominator and number of covered outings. Values are fixed two-decimal strings or null.
- **Comparison.** comparison and comparison_start describe the recent window. rate_differences are recent minus baseline at public reporting precision. Counting differences in the presentation subtract two qualified backend totals.
- **Trend.** Ordered points identify the ending official game, date, starting date, covered outings and the selected rate's components. A null value creates a gap. Separate same-date games retain separate positions.
- **Splits and inherited runners.** splits maps each represented group to the same sample contract. split_labels supplies known MLB club abbreviations. inherited reports covered and eligible regular-season relief outings, runner counts and percentages.
- **Empty and invalid reads.** An empty valid selection returns 200, zero appearances, empty trend/splits and null statistical totals/rates. Missing fields withhold only dependent values. A known zero denominator remains zero with a null rate. Malformed, duplicate or unsupported parameters return 400, an unknown pitcher returns 404 and a changed selection or unavailable date anchor returns 409. The API returns no private receipt body or operational identifier.

One bounded season query provides PP-02's qualified relation in official date/game order. The backend reuses that materialized population across both samples, splits and trend windows. Explicit-date reads require two SQL statements regardless of page count or split count. Resolving the default publication date requires an additional scalar anchor read.
