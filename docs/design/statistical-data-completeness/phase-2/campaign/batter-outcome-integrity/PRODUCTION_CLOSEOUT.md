# Public batter outcomes and historical acquisition closeout

The corrected PP-04 reader is live. The campaign adjudicated all 8,334 frozen game targets in 783 checkpoints. It accepted 8,200 game projections and documented 134 exclusions. The final production census verifies 2,121,149 of 2,156,227 official pitches (98.37%) and complete pitch sequences for 62,466 of 63,511 appearances (98.35%). All independently executable work under the frozen inventory has finished. [Final measurements](final-campaign-measurements.json) · [Frozen scope dispositions](unrequested-scopes.csv)

## Public outcome correction

For game 822934, at-bat 26, the stored single and the subsequently retained field-error observation remain intact. Game Log returns an unknown outcome for that at-bat. Its previous detail identity returns HTTP 409. The correction preserves the other supported outcomes, the batter order, the pitching line and independently qualified pitches. Two isolated PostgreSQL replays and two guarded production replays reproduced all seven original cases with stable review identities. The retrospective reviewed all nine games with the documented refusal through checkpoint 292. Two differed only in their local pitcher identifiers. The correction used zero provider requests. [Seven-case report](REPORT.md) · [Public API results](public-result.json)

After resumption, the same checks withheld 33 additional contradicted outcomes in 33 games. All 40 current holds matched the digest of their retained source, and all 40 concerned individual outcomes. Closing readbacks reconfirmed all seven original stale identities and all four unaffected appearance controls, including the 99-pitch control. No canonical play or historical publication was replaced by this correction. [Final reviews](final-outcome-reviews.json) · [Closing public checks](final-public-readback.txt)

| Production component | Revision |
|---|---|
| Render API | `f6a71f215b1d60dd4f56cb57a7424c7bbd7df647` |
| Vercel frontend | `37c55398b55121c2f90c01f1d54d27d997d72042` |
| Scheduled Sync V3 writer | `300e846642b5644a133bfd904ce3caf7d74247fc` |

All 46 targeted regressions passed. Candidate and release CI each passed all nine hosted jobs on the first attempt. The frontend and writer kept their existing deployments. [Regression results](final-regression.log) · [Candidate CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48919926156) · [Release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48922165694) · [Deployment identities](final-release-revisions.json)

## Production coverage

| Measure | Bulk campaign start | Checkpoint 292 | Final |
|---|---:|---:|---:|
| Games with qualified pitch sequences | 489 | 4,054 | 8,689 |
| Appearances with qualified pitch sequences | 4,387 | 34,024 | 62,466 |
| Qualified pitches | 143,820 | 1,162,662 | 2,121,149 |
| Appearances with qualified batter sequences | 10,449 | 38,939 | 62,844 |
| Represented batter rows | 90,626 | 342,962 | 550,157 |

The original pre-pilot census measured 136,185 qualified pitches. The bulk campaign started after the pilot and scale validation. Resumption after checkpoint 292 added 958,487 qualified pitches across 28,442 additional appearances. The entry-context read found both entry inning and score margin for 48,306 of 48,809 eligible relief appearances. Entry outs remained available for 1,396. [Original census](../../HISTORICAL_PITCH_TRACKING_CENSUS.md) · [Final census by competition and postseason round](../continued-execution/final-outcome-campaign/population.json) · [Entry evidence](../ENTRY_continued_final-outcome-campaign.json)

| Recorded selection | Complete pitch sequences / appearances | Qualified / official pitches |
|---|---:|---:|
| 2023 regular | 3,135 / 3,165 | 83,381 / 84,075 |
| 2024 regular | 18,361 / 18,478 | 637,517 / 641,534 |
| 2024 postseason | 260 / 260 | 6,176 / 6,176 |
| 2025 regular | 20,146 / 20,257 | 691,220 / 695,035 |
| 2025 postseason | 154 / 154 | 3,722 / 3,722 |
| 2026 regular | 20,004 / 20,791 | 687,620 / 714,172 |
| 2026 postseason | 406 / 406 | 11,513 / 11,513 |

Within the 2,121,149 qualified pitches, 2,120,194 had a classification, 2,120,191 had release speed, 2,113,583 had spin rate, and 2,120,194 had each plate coordinate. Of 370,087 in-play pitches, 368,648 had launch speed and 368,869 had launch angle. These counts describe individual recorded measurements. Season appearance completeness, cross-provider measurement agreement and public physical-movement methodology have separate requirements. [Field counts by season and competition](final-campaign-measurements.json) · [Savant measurement agreement](../call-registry/daily-measurement-coverage.json)

## Acquisition and remaining dependencies

| Frozen source family | Authorized scopes | Requests made | Unrequested |
|---|---:|---:|---:|
| Official play-by-play | 8,334 | 8,295 | 39 |
| Conditional official boxscores | 6,869 | 6,833 | 36 |
| Daily Savant | 798 | 439 | 359 |
| **Total** | **16,001** | **15,567** | **434** |

The resumed campaign executed 8,953 of these requests. The acquisition journal shows zero retries. Of 15,567 responses, 15,565 passed source acceptance. Two official boxscore responses were retained with refusal evidence. Projection reused existing boxscores for 1,420 qualified games. Of 439 acquired daily captures, 326 have a positive production receipt, 29 passed whole-date read-only verification across partitions, and 84 remain withheld. [Acquisition register](../ACQUISITION_STATUS.json) · [Request and retention journal](../attempts.ndjson) · [Source conflicts](../continued-execution/source-conflicts.ndjson)

The 434 unrequested scopes have explicit dispositions:

- Four dates lack the exact qualified daily schedule required by the existing source binder. These dates account for 36 games, their 36 conditional boxscores and four daily Savant captures. The dates are March 25, April 3, April 23 and May 4, 2026. Authorizing those four schedule scopes would allow a new qualification attempt for the 36 games. [Exact parameters and games](withheld-official-schedules.json)
- Three further play-by-play scopes were withheld. Boxscore 717633 failed the single-game-stat check. Boxscore 745519 contained a duplicate pitcher line. Game 824807 has an existing failed checkpoint, with 51 events seen and 50 stored. [Retained sources and marker](unqualified-source-readback.json)
- Of the other 355 unrequested daily captures, 277 lack required official game evidence, 59 include a postponed game that prevents the retained slate from binding on the requested date, and 19 include a withheld game projection. The closing dependency check incorporated newly retained official sources before determining those dispositions. [Complete-date dependencies](outstanding-daily-dependencies.json) · [Retained game bindings](mixed-slate-binding.json) · [Daily-only source inventory](../call-registry/daily-only-official-inventory.json) · [Unrequested scope register](unrequested-scopes.csv)

The 134 excluded game projections comprise 42 refusals to replace existing play evidence, 38 participant or pitching-line inconsistencies, 36 games missing the required schedule, 11 pitch projection refusals, two refused boxscores, two recorded lines disagreeing with confirmed boxes, two protected checkpoint-column discrepancies, and one existing failed checkpoint. The two protected cases are 823517 (66 events seen versus 65 in the bound source) and 823519 (62 versus 61). Both exceed the four-column permission manifest. Independently supported existing detail remains available. Any further action on these two checkpoints requires separate, target-specific authorization. [134 game dispositions](excluded-games.csv) · [Game refusal register](../withheld.ndjson) · [Participant evidence](../continued-execution/participant-limitations.ndjson) · [Projection evidence](../continued-execution/projection-limitations.ndjson)

## Resources and integrity

The provider transferred 2.104 GB on the wire and 7.077 GB decoded. The measured operator database connections received 16.294 GB. Across checkpoint intervals the logical database size grew 5.011 GB, including 2.768 GB of retained payload tables and 1.642 GB of pitch-event tables plus 0.302 GB of pitch-event indexes. Shared WAL movement was 17.121 GB, and cumulative temporary writes were 83.615 GB. These counters include concurrent platform activity and do not measure peak occupied disk. The first and closing physical readings were 15.73 GB and 10.92 GB free. The authorized floor was 6 GB. [Resource measurements](final-campaign-measurements.json)

The campaign spanned 43.50 hours from the first batch start to the final batch end, including operational pauses. Checkpoints used 27.84 hours of combined wall time. Successful projection calls recorded 3,868 operator CPU seconds. Peak measured operator RSS was 237.5 MB. Database dashboard samples reached 12% CPU and 61% RAM. Across 32,768 recorded public Game Log requests, median latency was 118.3 ms and the maximum was 1,795.7 ms. Median response size was 1,859 bytes and the maximum was 29,114 bytes. [Checkpoint journal](../checkpoints.ndjson) · [Public measurements](../verified/)

The closing organization meter showed 256.227 GB of uncached egress against 250 GB included and displayed $0.56 of shared overage. The conservative shared forecast through renewal was $13.73 against the $20 authorization. A separately billed campaign cost is unavailable. Billing settings and infrastructure stayed unchanged. [Meter readings and forecast inputs](../matcher-integrity/dispatch-gauges.ndjson)

All 63,511 Phase 1 appearance signatures across 1,101 pitchers matched. Account, follow, subscriber and immutable-publication checksums matched. All 460 temporary permission journals matched their original grants and policies after restoration. The final security read found no held locks, active acquisition leases, temporary policies, protected-column grants or orphaned checkpoint starts. The original signed recovery receipt remained valid. Recent scheduled writer runs completed successfully. [Signature verification](../continued-execution/final-outcome-campaign/signatures.txt) · [Account and publication integrity](../continued-execution/final-outcome-campaign/integrity.txt) · [Recovery](../continued-execution/final-outcome-campaign/recovery.txt) · [Security](../continued-execution/final-outcome-campaign/security.txt) · [Writer events](final-writer-events.json)

**Disposition.** Close this bounded campaign with the recorded exclusions. The four missing daily schedules are the smallest specific acquisition decision available if further recovery is wanted. Other incomplete slates, contradictory source evidence and restricted movement interpretations retain their documented limitations.
