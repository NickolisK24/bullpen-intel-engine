# Production report · historical pitch evidence campaign

**Gate 1 passed. Bulk acquisition paused at the egress safeguard before dispatch.** The frozen 16,001 unique scopes remain available. The shared organization has 36.387 GB uncached egress left in the current cycle. Four days at the lowest of the last three complete daily traffic observations would consume about 39.25 GB before the forecast 8–16 GB of campaign reads. This is a forecast of exposure. The billing dashboard reported zero uncached overage. [Billing assumptions, interruption test and readiness checks](PROGRESS.md)

## Retained evidence and public delivery

Boxscore 47059 and PBP 47062 established Zach Penrod’s MLB identity (683068) and his seven thrown pitches. Admission used the existing minimal historical identity path. His current club remains unassigned and roster status unverified. The official game has 11 credited pitchers, 260 pitches and 73 PAs. The existing competitive ledger represents nine of those pitchers and 230 pitches. All nine public ledger and appearance detail routes returned their official pitch totals. The previous detail IDs each returned HTTP 409. The two arms outside the accepted ledger population contribute the other 30 pitches, including Penrod’s seven. Their normalized evidence is retained. Adding appearances to the historical population would be separate work. [Public readback](GAME_744885_after.json)

| Date | Production receipt | Credited arms | PAs | Official pitches matched | Automatic calls excluded | Shifted ordinals |
|---|---:|---:|---:|---:|---:|---:|
| 2024-09-23 | 102168 | 35 | 303 | 1143 | 1 | 5 |
| 2026-03-29 | 102170 | 106 | 922 | 3647 | 15 | 6 |

Both whole-date receipts replayed to the identical IDs. Independent readback reconciled every credited arm against its official box and all PA indices and batter IDs against the retained PBP. Correction checks remain tied to current source digests. Public physical movement interpretations retain their pre-existing restrictions. [Retained daily sources, pitch keys and measurement counts](RETAINED_RECONCILIATION.json)

## Updated coverage register

Counts below use the 63,511 already-qualified appearances. Season/round breakdowns and normalized field counts are in [the original census](BEFORE.json) and [the final census](AFTER.json). Fair-ball and measurement denominators differ from all-thrown-pitch denominators. A recorded value for a restricted movement field confers no public methodology approval.

| Competitive population | Before | After |
|---|---:|---:|
| games | 8,823 | 8,823 |
| appearances | 63,511 | 63,511 |
| official | 2,156,227 | 2,156,227 |
| pitch games | 488 | 489 |
| pitch appearances | 4,378 | 4,387 |
| thrown | 143,590 | 143,820 |
| batter games | 1,194 | 1,195 |
| batter sequences | 10,440 | 10,449 |
| batter rows | 90,561 | 90,626 |
| start speed | 143,561 | 143,791 |
| spin rate | 143,507 | 143,737 |
| plate x | 143,561 | 143,791 |
| plate z | 143,561 | 143,791 |
| in play | 24,878 | 24,928 |
| launch speed | 24,805 | 24,855 |
| Relief entry inning | 8,062 | 8,069 |
| Relief entry score margin | 8,062 | 8,069 |
| Relief entry outs | 1,396 | 1,396 |
| Relief entry bases | 0 | 0 |

## Acquisition, resources and integrity

The campaign issued **zero** PBP, boxscore or daily Savant requests, including retries. Gate 1 reused both daily captures, 16 PBP responses and their official box and schedule authorities. None of the 6,869 conditional box requests has a final avoided disposition yet. All 8,334 PBP scopes, 6,869 conditional boxes and 798 daily captures are still pending. No acquisition lease is abandoned and no new temporary privilege was required. The two Phase 1 conflicts remain excluded. No infrastructure or billing setting changed. [Exact inventory and digest](../scale-validation/remaining-requests.csv.gz)

The Gate 1 observation window ran from 2026-12-11 03:11:41.701359+00:00 through 2026-12-11 03:12:22.614638+00:00. PostgreSQL database allocation changed by 425,984 bytes. WAL advanced 702,352 bytes and cumulative temporary writes increased 12,295,117 bytes. These are shared counters. [Resource deltas by table/index](RESOURCES.json)

Across 36 successful public requests on game 744885, response time ranged from 89.1 to 913.5 ms and decoded size from 1,166 to 20,449 bytes. Separate stale requests returned HTTP 409. Per-job billable egress and incremental invoice cost were unavailable. Provider bytes for this campaign were zero.

Matched live PP-02 inputs and checkpoint revisions 1101 pitchers 63511 rows. Verified original receipt 35632cb584feb0f06a89047c724dc8780b872c7a489421a8100ddb82f80ad191 chain length 28 tip 5880 root 5849 edition ('success', 'published', 5880, datetime.date(2026, 10, 28)) account and immutable-publication checksums all match. 5880 proof_valid {'through': '2026-10-28', 'schedule_source': 180, 'source_ids': [206, 207], 'games': [849799], 'appearances': 11, 'digest': '701918bdc5b38af0fc6bc99b482990a10102e7821bbca126ebf57cd5e3e9b073'}

## Release and resumption

Private API **dfcaae8472d40341348c5981b2eef2b0b11e237e**. All nine hosted jobs passed on the review branch and all nine on the release branch. Local focused regressions yielded 47 passes and one skipped PostgreSQL test in the unit invocation. The isolated full-date PostgreSQL rehearsal additionally passed for both dates. [Review CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48698274571) · [Release CI](https://github.com/NickolisK24/baseballos-sync-v3-execution/actions/runs/48701019097) · [Live API revision](API_RELEASE.json)

Frontend **37c55398b55121c2f90c01f1d54d27d997d72042**. Scheduled writer **300e846642b5644a133bfd904ce3caf7d74247fc**. No writer deployment or authority transition occurred. The original signed recovery receipt remains valid.

Resume the same digest when measured shared egress leaves room for ordinary demand and campaign operations, or after allowance renewal is confirmed. Keep the 6 GB physical free-disk floor. The first checkpoint remains 5–10 games. This report records a material operational pause. Bulk completion and additional Phase 2 obligations remain open.

Closing infrastructure readback showed 16.27 GB used of 32 GB, leaving 15.73 GB free and 9.73 GB above the 6 GB operating floor. The dashboard showed 5% CPU and 51% RAM at readback. These point samples do not establish peak usage. The closing uncached egress gauge remained 213.613 GB of 250 GB. The campaign used zero provider bytes. [Acquisition status register](ACQUISITION_STATUS.json)
