# PP-02 production closeout

**December 9, 2026. The appearance ledger is live on the production API.** The API-only rollout finished at 19:47:09 UTC. Production verification used bounded GETs, read-only database checks and desktop/mobile browser sessions.

| Production surface | Deployed Git commit | Deployment |
|---|---|---|
| Render API | `150ca38498cee2d8d47a39283b625604b077e73e` | `dep-dccqvtu1egvs73e9m2tg` |
| Render scheduled writer | `300e846642b5644a133bfd904ce3caf7d74247fc` | `dep-dcbkdiuk1f9s738nib5g` |
| Vercel frontend, baseballos.app | `96af8142ebce57a8c2337a1414659cc43f739a3f` | `dpl_3Xj3cf2XvK4Yyz1URVo48QGuo8cQ`, READY |

The API logged verify-only startup, emergency skip false, and current and target schema head `e241f709cd36`. The previous API deployment was `dep-dcbkdijrjlhs73fts9k0`. The [release-branch CI run](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48389671499) repeats verification on the identical integrated commit.

## Release scope

The approved backend implementation is `d93c5f248a72f0b6201ccebd598ffb901c656143`. The approved planning and implementation documentation is `0594e4da6d76a18b2356bb8381312f30d2bcc156`. The separate CI correction is `150ca38498cee2d8d47a39283b625604b077e73e`. From the previous API revision, the release diff contains the ten PP-02 implementation and verification paths plus CI workflow and audit accounting. The release adds a single public GET. The diff contains no writer, acquisition, scheduler, migration, model or frontend changes. [Private release PR](https://github.com/NickolisK24/baseballos-sync-v3-execution/pull/1)

## CI correction

The four existing shards gained three, two, two and six files respectively. All original file assignments are intact. Shard four owns the six added suites that need the isolated PostgreSQL harness. All 60 tests from the 13 added files passed in a local PostgreSQL-enabled run (194.92 seconds). The hosted collection check now accounts for 11,317 test cases across 499 files.

Two independent failures already appeared on deployed revision `300e846642b5644a133bfd904ce3caf7d74247fc`. The private repository lacked two Git objects from the original public migration review. CI now fetches those exact SHA-pinned objects for its existing byte-for-byte comparisons. The incident reducer's post-incident accounting also predated the reviewed V3 final-inning qualification and published dashboard reader changes. Its approved-current digests now match the actual deployed files. The original incident digests, exact assertions, migration bytes, game-finality logic and dashboard implementation are preserved. [Baseline CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/47948526509)

Both the [private branch CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48384858075) and [pull-request CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48384905230) passed all nine jobs before activation. The release branch fast-forwarded at 19:45:32 UTC to the exact green SHA. The PR PostgreSQL shards reported 11,309 passed and eight existing conditional skips. Seven of those eight also passed in a supplemental run using their matching dialect, Git comparison ref or isolated server. The remaining historical Phase 0E documentation-diff check is inapplicable to this change. None of the 60 newly assigned tests skipped in their local run. No test was removed or disabled.

## Writer and recovery boundary

The API and cron are distinct Render services with automatic deploys off. The private release base is `release/dec6-offseason`. The recovery operator binds the exclusive **writer** revision and signed predecessor in `sync_v3_control.authority`. The API's additive read needs only existing SELECT privileges and the existing credited-appearance view. The API has no reason to acquire the writer lock or change the revision in that control row.

Before rollout the read-only recovery operator validated edition 5870 through the predecessor chain to root 5849 and qualified 30 clubs, with represented workload through October 28. The recorded receipt digest was `35632cb584feb0f06a89047c724dc8780b872c7a489421a8100ddb82f80ad191`. The legacy login was fenced; the V3 worker, projector and publisher had their expected logins. The 19:19 UTC Render event recorded a successful ordinary scheduled execution.

The scheduled cycle beginning at 19:45:21 UTC finished successfully at 19:47:45 on its original deployment. After rollout the read-only recovery check qualified edition 5871 through root 5849, with the same receipt digest, 30 clubs and October 28 workload date. Its calendar witness was observed December 9 at 18:45:24 UTC and qualified through December 10 at 00:45:24 UTC. Both readbacks observed identical writer authority and role fences. There was no authority transition, recovery execution, writer restart or manually triggered synchronization.

## Production ledger verification

The ledger returned 404 immediately before release. After release the following bounded GETs passed, including no-store responses for the tested success and error cases.

| Production selection | Returned / qualified | Response body bytes | Elapsed ms |
|---|---:|---:|---:|
| Blackburn 722, 2026 regular season, default page | 25 / 62 | 16,897 | 379 |
| Chapman 78, 2026 competitive relief, max page | 50 / 54 | 31,151 | 187 |
| Blackburn, 30 dates through Oct 28, recent five | 4 / 4 | 3,661 | 104 |
| Chapman, default publication date window, limit two | 1 / 1 | 1,685 | 190 |
| Blackburn, 2025 club 147, limit two | 0 / 0 | 1,123 | 109 |
| Pitcher 2, July 24–Aug 7, all clubs | 6 / 6 | 4,961 | 105 |
| Same dates, club 108 | 5 / 5 | 4,327 | 131 |
| Same dates, club 144 | 1 / 1 | 1,726 | 105 |

Bytes are decoded HTTP response-body bytes. Times are individual client-observed GETs, including network and connection setup when applicable. They do not measure sustained capacity. Blackburn's initial two-row regular-season page and continuation took 170 and 119 ms. Their ordered concatenation exactly matched a four-row read pinned to the same selection ID. All four game keys were distinct; all three reads reported the same 62 qualified appearances. Reapplying that cursor to postseason returned 409 `selection_changed`; requesting 51 rows returned 400 `invalid_limit`. Chapman's 14-date relief window returned a settled empty selection.

The two historical club reads for pitcher 2 returned five and one appearances respectively and counted the confirmed nonmatches. In Blackburn's 2025 selection the API reported 11 unknown and five resolved club attributions among 16 candidates. All 16 lacked qualifying finality. Both the club-filtered and all-club reads therefore returned unavailable and zero qualified rows. Production demonstrates disclosure of unresolved attribution in this sample. The PostgreSQL fixture separately demonstrates a qualified unknown-club outing, preserving its all-club counts and excluding it from a club-specific denominator.

## Existing public behavior

Blackburn's four (date, outs, pitches) triples matched recent-work: Oct 7 (5, 7), Oct 5 (3, 12), Oct 3 (5, 25), and Sep 29 (5, 18). His 100-day legacy logs response was byte-identical before and after rollout at 6,070 bytes. Recent-work returned 4,747 bytes and the same pitching facts. Compared with the retained Dec 9 read, only the last-successful and last-morning sync timestamps advanced. The existing recent-work GET took 5.69 seconds in the post-release sample.

Chromium loaded `/pitcher/722` at 1440×1000 and `/pitcher/78` at 390×844. Both made one initial pitcher GET, kept the header mounted on Back/Forward, and fetched publication history only when expanded. Reopening the section reused the response. NYY and BOS Team Board links worked. Overview retained October 28 as its data-through date, the withheld arm read and the unknown days-since-last-appearance value. Both sessions completed without an observed API error or uncaught page exception. The harness suppressed telemetry POSTs. These production observations establish offseason behavior.

No schema, canonical storage, source acquisition, synchronization schedule or frontend tab was changed. The immutable historical edition limitation still applies. No subsequent pitcher-profile package was started.
