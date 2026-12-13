# PP-06 verification

## Release baseline

Read-only Render deployment inspection identified live API `f6a71f215b1d60dd4f56cb57a7424c7bbd7df647` (dep-dcebpsl9el5s73a6kbng) and scheduled writer `fe668c66a91c0fe292c9dec91a71f020a04dbd89` (dep-dcev3ls0916s739ahqmg). Vercel reported READY deployment dpl_7oZAs1NF3naehSipjqg3b2YYj5gq with the baseballos.app alias at `37c55398b55121c2f90c01f1d54d27d997d72042`. The checked-out Phase 2 closeout base is `b92a7e77f95e42ccd03d80e2f60f575013f6703f`.

## Independent source verification

The retained October 12, 2024 official game and Savant files for 775326 reconciled across 12 pitchers and 42 pitcher/type groups in the isolated historical PostgreSQL replay. The direct source check independently counted 313 throws and four automatic calls, verified every type count and velocity mean, and verified 313 spin inputs against the original official play evidence. Pooled call results matched independently across all 12 pitcher responses.

| Measure | Verified numerator / denominator |
|---|---:|
| Strike | 209 / 313 |
| Swing | 164 / 313 |
| Called strike | 45 / 313 |
| CSW | 106 / 313 |
| Whiff | 61 / 164 |
| Contact | 103 / 164 |

Reproduce from the private backend directory with `PYTHONPATH=. python scripts/verify_arsenal_retained_game.py LOCAL_POSTGRES_URL RETAINED_775326_JSON`. The verifier accepts a localhost replay database and reads the existing source bundle.

## Bounded production-evidence comparisons

The candidate Flask process ran locally using the product API database role in read-only transactions. These are uncompressed JSON sizes and individual wall times including network round trips, with a cold first request. They are observations on the local candidate, not deployed Arsenal endpoint latency. All seven baseline summaries independently matched the selected counts and official pitches from the deployed ledger HTTP endpoint. All eight candidate reads executed two SQL statements each.

| Pitcher ID | Population | Read | Complete/selected outings | Qualified/official pitches | Bytes | SQL round trips ms | Request ms |
|---:|---|---|---:|---:|---:|---:|---:|
| 1434 | 2024 regular | summary | 46/46 | 1044/1044 | 16,021 | 369 | 999 |
| 1434 | 2024 regular | locations | 46/46 | 1044/1044 | 14,246 | 436 | 460 |
| 722 | 2025 regular, club 121 | summary | 7/7 | 424/424 | 11,909 | 177 | 201 |
| 722 | 2025 regular, club 147 | summary | 8/8 | 242/242 | 10,292 | 164 | 186 |
| 78 | 2026 regular | summary | 52/53 | 819/841 | 13,905 | 391 | 413 |
| 722 | 2026 postseason | summary | 4/4 | 62/62 | 7,987 | 160 | 181 |
| 722 | 2026 competitive | summary | 64/66 | 1267/1300 | 22,004 | 423 | 448 |
| 124 | 2024 postseason | summary | 1/1 | 33/33 | 6,177 | 169 | 191 |

Chavez's baseline includes 533 cutters out of 1,044, or 51.05%. The recent five outings include 49 cutters out of 104, or 47.12%, a difference of −3.94 percentage points. All 1,044 have measured velocity. His matched-call subset covers 32 of 46 appearances and 732 throws, with CSW 202/732 and contact 268/314. The 189 in-play pitches include 188 exit velocities and 188 launch angles. The one missing exit velocity makes a complete EV claim unavailable.

Game 747062 contains an official FF that Savant classified PO. Seven official four-seam observations remain available in the selected outing; six enter the matched four-seam call population. Game 822934 retains its withheld outcome for at-bat index 26. Its 101 official pitches remain visible as the parent total; zero qualify for an Arsenal sequence. Isolated controls also show that a held batter outcome alone leaves independently qualified pitches unchanged.

## Original review baseline regressions and performance

- 47 backend tests passed in the PP-02 through PP-05 ledger, public recent-work and existing Arsenal suites. The new PostgreSQL controls cover exact source/marker binding, an unknown type, independent missing speed and spin, coordinate zero, count and club filters, date and recent windows, zero denominators, cross-provider type disagreement, held batter outcomes, superseded daily match receipts and stale location identities.
- 1,337 frontend unit tests passed. The Vite production build completed. Arsenal's lazy chunk is 15.25 kB uncompressed and 5.53 kB gzip in the measured build. Shared Game Log presentation is a separate reusable chunk.
- 34 Chromium profile tests passed across Overview, Workload & Deployment, Performance, Game Log and Arsenal. 15 WebKit tests passed across Arsenal and workload/date controls. After adjusting monthly trend spacing, all four Arsenal scenarios passed again in both Chromium and WebKit. Browser verification covered a retained Chavez replay at 1440 and 390 px, lazy requests, history, request cancellation, retry after 409, comparison filters, visible coverage and contained tables. These are desktop-engine and mobile-viewport checks, not physical iOS hardware measurements.
- Overview issued one profile request. Selecting Arsenal issued one catalog request and one aggregate. Pitch-type, after-count and comparison changes each refresh the aggregate. Switching the displayed trend uses the same response. Opening the enlarged location plot issued one bounded detail request.
- Isolated PostgreSQL EXPLAIN ANALYZE over three retained selections measured 10.354–46.532 ms of database execution across six statements. Warm shared buffers and sparse historical fixture coverage differ from the production database. The measurements file preserves planning time, buffer reads, query counts, payload sizes and end-to-end times separately.
- GitHub hosted CI, production deployment and post-deployment smoke tests belong to a separately approved release.

[Machine-readable comparisons and plans](verification-evidence.json) · [Desktop](desktop.png) · [Mobile](mobile.png)

## Final tracking review

The isolated date projection replayed the retained Savant and official play-by-play bytes at their original SHA-256 values, checked the current receipt and all official pitch participants and ordinals, and reproduced its field exceptions. The first run inserted 313 rows. The second returned zero. The relation occupied 106,496 bytes including its index in this isolated database. This single-date footprint is not a production storage forecast.

All 313 throws had a known stance, before-count, provider zone, paired batter limits, spin axis, release side and release height. All 43 eligible in-play events had a Savant EV. The independent source verifier compared classification groups, measured release means, native-axis bins and L/R first-pitch selections for all 12 pitchers. Chase reconciled to 64/166, CSW to 106/313, contact to 103/164, in-zone contact to 75/100, out-of-zone contact to 28/64 and hard hit to 15/43. Matthew Boyd’s selected outing had 33 throws; three matched left-handed, 0–0 before-pitch. Browser controls exercised both filters and the source-specific paired limits on this real replay.

PostgreSQL controls covered empty inputs, missing zone on take versus swing, missing eligible exit velocity, true zero, classification disagreement, missing limits, an independent terminal batter refusal, a superseding daily receipt and stale detail after projection. The full API reads used the isolated replay owner. A separate product-role check verified SELECT on the projection and absence of INSERT, UPDATE, DELETE and raw payload SELECT. A separate end-to-end request under an emulated product login returned all 33 Boyd pitches. The local writer-rehearsal fixture required transaction-local read grants and read policies on its existing baseline relations for that role simulation; they rolled back. The proposed production DDL changes only the new relation. The final DDL was also exercised transactionally and rolled back in isolation.

| Isolated request | SQL statements | Request ms | JSON bytes |
|---|---:|---:|---:|
| Boyd, full outing | 2 | 149.47 | 7,960 |
| Expanded locations | 2 | 23.97 | 5,503 |
| Left-handed stance | 2 | 24.79 | 5,152 |
| Left-handed, 0–0 before | 2 | 27.56 | 4,022 |

Six EXPLAIN ANALYZE plans across regular, postseason and combined samples measured 7.569–30.314 ms execution. Local timings include no production latency guarantee. A populated projection across multiple production seasons remains a release verification step.

48 relevant backend tests, 1,337 frontend unit tests, 36 Chromium and 17 WebKit browser scenarios passed. The Vite production build passed. The final lazy bundle measured 18.77 kB (6.59 kB gzip). All six Arsenal scenarios passed again in each browser after the vertical-scale adjustment. Both screenshot scenarios passed on a fresh preview. The Arsenal-only browser suite includes retained Matthew Boyd controls at 1440 px and 390 px. [Measured results](tracking-verification.json) · [Desktop tracking](tracking-desktop.png) · [Mobile tracking](tracking-mobile.png)
