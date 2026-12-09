# Verification and performance

For the subsequent release decision, CI correction and production observations, see the [production closeout](PRODUCTION_CLOSEOUT.md).

**Evidence date December 9, 2026.** Tests and timings are local. The confirmed production revisions identify the baselines. No PP-02 endpoint was deployed or exercised in production.

## Results

| Verification | Result |
|---|---|
| Private backend, production-base comparison | 150 passed. Includes the six PostgreSQL ledger tests, existing performance/history, public recent-work, club-attribution and finality suites, freeze-policy tests and actual branch-diff guards. The test checkout used the deployed private SHA as its integration base. |
| Public application backend at the deployed frontend revision | 44 passed on a separate disposable PostgreSQL database for existing public recent-work, performance/history and finality. |
| Public frontend pitcher unit tests | 84 passed. |
| PP-01 Chromium journeys on a local production frontend build | 8 passed. Covered default Overview, identity and history navigation, deferred archival GET, chart null/zero/date handling, retries, partial errors, cancellation, expired workload and desktop/mobile layouts. |
| Private CI shard accounting | The ledger suite is assigned to one shard. Full repository accounting fails on 13 pre-existing Sync V3 files (60 test cases). Independent execution on unchanged `300e8466` produced the same unassigned files and cases. Unchanged baseline covered 11,251 of 11,311 collected items. PP-02 covered 11,257 of 11,317. The six new cases are all assigned. This is a repository-wide CI limitation for a future release. |

### Representative scenarios

| PostgreSQL fixture | Observed result |
|---|---|
| Mixed relief, start and unknown roles; R, F and spring games; two historical clubs distinct from the current club | Explicit competition and scope select the intended population. All-club counts retain unresolved and conflicting attribution. A club request reports unknown, conflict and confirmed nonmatch separately. |
| Missing pitches with outs, positive pitches and zero outs, zero/zero placeholder, missing pitches and zero outs | First two qualify. The latter two have distinct exclusion reasons. Known zero walks and outs remain numeric zero. Missing BF and unsupported zeros remain null. Positive-work qualification matches the existing helper on its comparable fixture. |
| Settled schedule, four non-final states (including cancellation/other), a resumed date, planned processing and a reconciled official receipt | Final positive work qualifies. Unsettled/session evidence stays out. Verified zero ER/K survives. Conflicting HR is null. Role disagreement removes confirmed relief status. Contradictory schedule sides withhold affected matchup facts. |
| Doubleheader plus an earlier date; one-row page then two-row continuation; recent cap | All three distinct keys return exactly once in deterministic order. The first page already carries the whole selection's coverage. Page size may change. Repeated inputs preserve the selection identity. |
| Correct earlier, off-page row; wrong scope, unknown cursor key, duplicate pitcher/game insert | A stale token or changed filter receives 409. An absent key in a valid context receives 400. The canonical unique constraint rejects the duplicate. |
| Five inclusive date windows, boundary games, invalid/duplicate parameters, empty season, bad identity | Exact inclusion at N−1 days. Invalid range, sort, enum and limit fail. A settled empty selection and an unresolved population are distinguishable. Missing pitcher yields 404 on a valid request. |
| December publication generation time and October represented date; missing or rotated anchor | The default range still ends in October. An incompatible anchor or immutable edition request is refused. The existing browser fixture separately proves current-workload withholding. |
| Request accounting and public response parity | Explicit ledger read uses two database statements independent of page size. Existing pitcher paths retain their prior response and request behavior. |

## Retained-data measurements

PostgreSQL 17 on localhost, restored from the December 6 rehearsal archive. The local subset included pitchers, game logs, scheduled games and ingestion work items with their relevant indexes. Unrelated relations, payloads and foreign keys to omitted tables were outside this timing fixture. The functional tests used the normal disposable schema. The archive contained 54,332 game logs dated March 20, 2024 through October 28, 2026; 21,228 resolved clubs, 1,661 explicitly unresolved and 31,443 legacy null statuses. It held 4,966 schedule-side rows for 2,483 games and 370 completed ingestion markers, with zero performance-line receipts on these markers. The dated December 9 assessment measured **55,164** distinct pitcher/game keys in a different database observation, **25,166** resolved and **29,998** unresolved. Neither observation establishes current league-wide historical completeness. Both had zero populated game-log LI values.

Measurements below used the full Flask app, an uncompressed test-client GET, one warm-up then ten warm requests per case. Times are milliseconds. DB execution is one separate `EXPLAIN (ANALYZE, BUFFERS)` of the population/page statement. Response bytes include the complete JSON body. All five explicit populations issued two SELECTs (identity and ledger). The implicit/explicit publication anchor adds a two-column indexed-metadata lookup without transferring a dashboard payload.

| Internal pitcher and selection | Candidates / qualified / returned | Response bytes | Request median / max | Ledger SQL |
|---|---:|---:|---:|---:|
| 722, 2026, page 25 | 66 / 66 / 25 | 16,174 | 16.52 / 17.76 | 11.239 |
| 78, 2026 relief, page 50 | 54 / 54 / 50 | 29,384 | 11.19 / 15.47 | 5.806 |
| 722, 30 dates through Oct 28 | 4 / 4 / 4 | 3,592 | 6.43 / 6.90 | 1.597 |
| 722, 2026, recent 5, page 1 | 66 / 5 / 1 | 1,770 | 13.11 / 13.35 | 7.923 |
| 579, 2025, club 147 | 81 / 0 / 0 | 1,111 | 6.54 / 7.13 | 2.557 |

The 722 recent-five continuation returned HTTP 200 and 1,772 bytes. Recent-N still evaluates bounded candidates to calculate accurate exclusions and full counts. The 579 sample could not establish game finality for any of the 81 candidates. The response was unavailable; it does not establish that the pitcher made zero appearances. For 78, only 28 of 54 selected outings had BF, even though all 54 had recorded outs and pitches.

The 30-day plan used the pitcher/date index, four checkpoint lookups and four game-side index probes inside one SQL statement. The 78 and 579 plans each chose one sequential scan of the small schedule relation. Plans read no pitch-event table, publication payload or provider body. Warm shared-block hits for the five ledger plans were respectively 1,265, 268, 86, 1,265 and 271, with zero physical block reads. These data support using existing indexes. They do not establish cold-cache, network, concurrent or production latency.

## Before and after

The unchanged `/api/bullpen/pitchers/722/logs?days=365` returned 66 rows and **30,790 identical bytes** on the deployed backend source and the PP-02 source against the same retained data. SHA-256 was `0e607e1589b5749987e774800f63f1c2fc2ce1577427eb8933cf398040bda1c5`. Both used one SQL query. Ten warm request medians were 4.41 and 4.33 ms in the paired run. The new ledger performs additional finality, coverage and coherence checks and returns a different, paged contract. Its times are reported separately.

The prior December 9 read of Blackburn's public recent-work and the new October 28 historical window agree on all four ordered (date, outs, pitches) triples: Oct 7 (5, 7), Oct 5 (3, 12), Oct 3 (5, 25) and Sep 29 (5, 18). PP-01 still makes one initial pitcher request, with zero calls to the ledger. Competitive fixtures establish local positive behavior. The PP-01 production closeout establishes live offseason withholding. Neither is competitive-season production verification of PP-02.

## Reproduction

Run the six tests in `backend/tests/test_pitcher_appearance_ledger.py` with the repository's test runner and a disposable PostgreSQL URL. The private regression set also uses `test_pitcher_performance_history.py`, `test_public_recent_work.py`, `test_appearance_team_authority.py`, `test_game_finality.py`, `test_freeze_policy.py` and the Phase 0E/public-route freeze guards. Supply the real integration ref for branch-diff guards. Frontend checks use `node --test tests/pitcher*.test.mjs` and `npx playwright test pitcherProfile.spec.mjs` from the application frontend. Timings can be repeated on a local retained copy with the five GETs above, SQLAlchemy statement counting and PostgreSQL EXPLAIN. Production credentials and provider calls are unnecessary.
