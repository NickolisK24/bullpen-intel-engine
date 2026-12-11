# Historical acquisition under the revised $20 ceiling

Six checkpoints completed against the frozen manifest. All 51 new games passed official pitch-count and plate-appearance checks. Three of the six daily Savant sources qualified. The other three are retained. Bulk dispatch is paused at a reproducible coverage blocker in the deployed call vocabulary.

| Historical date | Games | Selected appearances | Qualified profile pitches | Official full-game PA | Complete daily Savant |
|---|---:|---:|---:|---:|---|
| 2024-09-09 | 9 | 72 | 2,454 | 670 | Held |
| 2024-09-12 | 8 | 67 | 2,121 | 580 | Qualified |
| 2024-09-16 | 10 | 80 | 2,794 | 734 | Held |
| 2025-04-03 | 5 | 39 | 1,400 | 365 | Qualified |
| 2025-04-14 | 10 | 68 | 2,725 | 744 | Qualified |
| 2025-04-24 | 9 | 73 | 2,617 | 665 | Held |

## Reason for the hold

Game 745130, PA 3, pitch 3 and game 778193, PA 67, pitch 1 both have MLB code P with description Pitchout and Savant pitchout with outcome B at the same ordinal. Neither date can pass the current exact call dictionary. Game 745860, PA 64 has MLB code V and description Automatic Ball, paired with Savant automatic_ball/B. The official non-thrown event carries pitch number zero and occupies Savant ordinal one. Both provider observations remain retained. The failed test occurs before the remaining identity and measurement checks. Mapping these calls can enable further validation; it cannot by itself qualify any complete date.

The pitchout rejection recurs across seasons. Every play-by-play date in the frozen inventory also has a daily Savant scope, and the manifest does not identify its pitch-call vocabulary ahead of acquisition. Continuing to dispatch entire dates would repeatedly acquire sources for a known unsupported reconciliation case. Official-only fallback completed for every affected game in hand. Recommendation for founder review is a narrowly tested addition of the two exact call pairs to the existing matcher and replay of the three retained dates. This requires no new provider requests. Preserve participant, ordinal, call, pitch classification, velocity and complete-date checks.

[Pitchout observations and source hashes](source-conflicts.ndjson) · [Automatic-ball observation](2024-09-09-unmapped.json)

## Coverage and inventory

The six checkpoints added 399 selected appearances, 14,111 qualified pitches and 3,577 public batter rows. Across the full database census there are now 171,482 qualified profile pitches of 2,156,227 official pitches. They cover 5,178 appearances and 591 games. There are 11,240 batter sequences and 97,724 public batter rows. Release speed is present on 171,453 qualified pitches and spin rate on 171,392. Exit velocity is present on 29,585 of 29,664 in-play pitches. These are official-source field counts. Cross-provider agreement is reported separately in the positive daily receipts. The public movement restrictions continue to apply.

Across all 12 campaign checkpoints, 200 unique provider scopes have been retained, comprising 102 play-by-play, 86 boxscores and 12 Savant dates, with zero retries. All 102 official games qualified. Nine daily Savant dates qualified and three are held. The campaign has added 27,662 qualified profile pitches across 791 appearances. A further 15,801 scopes remain in the frozen manifest, comprising 8,232 play-by-play, 6,783 conditional boxscores and 786 daily Savant captures. The digest remains `41f9c3cf71e909f0f2f67c27e23e167fc611f17d4db78f4ffd5101509c401f28`.

[Cumulative register](../ACQUISITION_STATUS.json) · [Census by season and competition](april-milestone/population.json) · [Entry coverage](../ENTRY_continued_april-milestone.json)

## Resource and production verification

This resumption retained 99 provider responses. They used 16.33 MB on the wire and 46.56 MB decoded. Metered database connections received 108.22 MB. Database size increased by 30.74 MB across the six observed batch windows. WAL advanced 141.92 MB and the cumulative temp-write counter advanced 492.95 MB during those windows. These counters include concurrent database activity. The closing physical gauge reported 16.35 of 32 GB used, 15.65 GB free, CPU 3% and RAM 53%. Recorded batch wall time totaled 809 seconds including waits. The campaign process peaked at 187 MB RSS.

The shared organization meter rose from 218.868 to 219.101 of 250 GB through the December 15 renewal. It remained within the included uncached allowance. Campaign-attributable billing is unavailable. The conservative forecast reserves 118.56 GB for ordinary demand, 26.733 GB for campaign transfers and 1 GB for the next checkpoint. At $0.09/GB with 30.899 GB included remaining, the estimate is $10.39 against the $20 total authorization. No billing changes were made. [Resource measurements](resource-measurements.json) · [Supabase egress pricing](https://supabase.com/docs/guides/platform/manage-your-usage/egress)

All 204 sampled public Game Log ledger, appearance, pitch and batter requests passed. Median latency was 112.7 ms and the maximum was 415.6 ms. All 63,511 Phase 1 signatures matched. Account and immutable publication checksums matched, and the signed recovery proof verified through tip 5881. No temporary grants were required. The closing catalog and queue checks found no residual manifest policy, protected column grant, held advisory lock, running lease or orphan checkpoint. Render recorded successful ordinary writer execution at 11:32:20 UTC, event evt-dcdtuh6q1p3s7393149g.

The verified production revisions were API `2935212e76d38bbf4291cbf22a2ee1da80d9872d`, frontend `37c55398b55121c2f90c01f1d54d27d997d72042` and scheduled writer `300e846642b5644a133bfd904ce3caf7d74247fc`. This run used the deployed implementation throughout.

[Signatures](april-milestone/signatures.txt) · [Account and publication integrity](april-milestone/integrity.txt) · [Recovery](april-milestone/recovery.txt) · [Security readback](april-milestone/security.txt)
