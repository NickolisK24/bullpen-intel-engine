# Six-game correction and historical acquisition pilot

**The six-game correction is serving in production. The two pilot responses are durably retained.** The October 12, 2024 pilot resolves every official thrown pitch in game 775326 in isolated PostgreSQL. The remaining rollout dependency is admitting historical evidence to the projector when its schedule and confirmed box already exist under different capture identities. Prove that delivery on the retained pilot before purchasing capacity or authorizing bulk requests.

## Production correction

| Official game | Pitch owners corrected | Previously withheld pitches now served |
|---|---:|---:|
| 824546 | 1 | 105 |
| 823169 | 3 | 89 |
| 849826 | 1 | 82 |
| 849799 | 1 | 96 |
| 823573 | 4 | 24 |
| 825034 | 1 | 12 |

The authenticated projector updated 11 existing pitch rows and six processing fingerprints. It retained observation ordering, incremented correction metadata and bound each correction to the reviewed PBP digest. The rehearsal included the production semantic final-owner trigger, the six ordered game locks, and the exclusive writer lock. Four games had a current legacy final owner. For game 823573 the older pinned PBP and reviewed PBP produced identical projections across 246 events. The other two games had no current legacy final owner. The pitching lines on newer available boxscore editions agreed across both pitching sides.

The temporary column grant covered only the two ownership columns. Permissive and restrictive database policies constrained complete before/after row hashes, the specific projector connection and transaction, and the writer lock. An unapproved owner failed in rehearsal. An induced rollback restored the original grants and policies. Independent connections compared all applicable table and column grants, policy definitions and RLS settings after production apply and repeat. The repeat found zero edits. The private evidence bundle preserves original permissions, row preimages, source digests and execution scripts. Its SHA256SUMS manifest digest is `90fdaa6d4d90d62c83a33c44098c137acabb71122ba4586b6ae8e6aee44e27d7`.

Fresh production readback matched 63,511 PP-02 appearances across 1,101 pitchers and 2,156,227 official pitches. Complete pitch sequences rose from 4,158 to **4,170** and qualified pitches from 136,185 to **136,593**. All 56 affected-game pitching lines, 444 stored batter events and 52 scoped season receipts passed before/after checksums. The 12 previously withheld public detail responses served 408 pitches. Each old detail identity returned 409. Adding qualified per-batter observed pitch counts was the only change in the combined ledger, workload, performance and batter response for each of the 12. Removing just that newly available property reproduced all 12 original response hashes. [Public verification](production-verification.json)

The scheduled writer already assigns pre-substitution pitches to the previous pitcher and rejects an ambiguous prior or inconsistent new owner. Tests exercised both paths. The reviewed normalizer matches the deployed writer. No preventive deployment was warranted for this specific defect. Later source corrections that would change an already persisted owner still require verified correction authority. There is no standing ownership grant.

After execution the ordinary published run was successful, the exclusive V3 authority revision matched its pin and recovery proof was valid at edition 5878. The 26-edition chain reached the original signed receipt at root 5849. Account, follow, subscriber and immutable publication checksums matched. The recovery workload still covered the original October 28 scope. This was a read-only verification of continuing recovery capability.

## Two-request pilot

| Receipt | Provider | Wire bytes | Decoded bytes | PostgreSQL payload column bytes | Acquisition + retention wall | Local client CPU |
|---|---|---:|---:|---:|---:|---:|
| 45567 | Official MLB PBP, gzip | 114,531 | 603,095 | 233,188 | 1.016 s | 0.069 s |
| 45568 | Daily Savant detail, identity encoding | 217,582 | 217,582 | 116,702 | 1.864 s | 0.059 s |

Exactly two GETs completed. Both historical jobs finished and their retained hashes were independently read from production. The existing exact daily schedule and boxscore receipt 9155 were reused. The retained CSV envelope occupies 238,169 logical bytes. Acquisition peak local process RSS reached 113,295,360 bytes. Provider transmission totaled 332,113 bytes. The pilot used a local acquisition client and isolated projection. Per-job billed Supabase outbound volume, hosted CPU time, production WAL and a marginal invoice charge could not be attributed. [Receipt and digest readback](retention.json) · [PBP timing](pbp-metrics.json) · [Savant timing](savant-metrics.json)

Official play order gave 78 plate appearances and 313 thrown pitches. The daily capture had 317 rows, including four automatic calls. All 313 thrown pitches matched uniquely on game, plate appearance, pitch ordinal, pitcher and batter. All 12 pitchers matched the two-sided boxscore counts. Release speed and pitch type agreed for every pair. Isolated Game Log served each pitch sequence, batter sequence and composition total. Replay returned 313 unchanged pitches, zero inserted, updated or superseded. Official pitch type, speed, spin, extension, plate coordinates and both zone limits were present on all 313. All 43 fair balls in play had official launch angle and speed. Across all thrown pitches the CSV had 97 launch speeds and 98 angles, including other contact. The capture can support different denominators for distinct questions. [Per-field counts, timings and replay](pilot-reconciliation.json)

Isolated first projection took 0.432 s wall and 0.313 s client CPU, with 93,122,560 bytes peak RSS. Pitch table and indexes grew 196,608 and 57,344 bytes respectively. PA table and indexes grew 16,384 and 24,576 bytes. The marker fit existing pages. Total growth was **294,912 bytes**, including 81,920 index bytes. The local WAL position advanced 446,872 bytes. These figures describe one logged PostgreSQL run.

Production has zero selected generation inputs binding this game's deployment calculation and zero current public pilot pitch rows. The historical Savant reader returned unqualified with 12 provider lines and zero same-capture official lines. This makes the distinction between retained source evidence, isolated qualification and public delivery observable. Reusing the earlier confirmed box should not require refetching it or changing its acquisition identity.

## Movement and location

The 2024 game supplied 177 left-handed and 136 right-handed pitches. On all 313, the provider-native arm-side number matched signed Savant pfx_x at multiplier 1. Applying the documented feet-to-inches multiplier of 12 gave a median absolute discrepancy of 7.81. MLB induced break against 12 × Savant pfx_z differed by a median 0.02, maximum 0.04. Two editions now reproduce the native arm-side discrepancy. Decision X remains in force. Median plate x/z differences were 0.000081/0.000141 feet in 2024 compared with 0.0154/0.0684 in the retained 2026 game. Savant documents a change of plate reference plane in 2026. Keep the original provider, reference year, handedness, coordinates and gravity convention. [Paired measurements](movement-comparison.json) · [Physical definitions and prior edition](../PITCH_MOVEMENT_VERIFICATION.md) · [Provider field documentation](https://baseballsavant.mlb.com/csv-docs)

## Remaining scope and capacity decision

| Source | Remaining exact scopes | Estimated decoded payload | Estimated physical evidence columns |
|---|---:|---:|---:|
| Official PBP | 8,357 games | 4.87 GB | 1.88 GB |
| Conditional official boxes | 6,885 games | 1.20 GB | 0.20 GB |
| Conditional daily Savant | 802 dates | 1.80 GB | 0.97 GB |
| **Total** | **16,044** | **7.87 GB** | **3.05 GB** |

The PBP population includes 59,329 appearances and 2,019,321 official pitches. The inventory removes precisely the two retained pilot scopes. The remaining 1,472 applicable games already have boxes. Prior per-row size estimates in the CSV are retained for comparison. The updated table uses 409 retained PBP bodies for mean logical size, 1,938 boxes for mean logical size, a 40-box physical sample, and both newly measured physical-to-decoded ratios. Savant uses 8,821 represented game/date entries × 294 estimated full-game pitches × 217,582/313 decoded bytes. Daily listings can contain additional games. At the observed transport encodings, projected traffic is about 0.92 GB PBP, 0.21 GB modeled compressed boxes and 1.80 GB Savant. A change in provider encoding changes wire volume. The separate 365 conditional schedule dates and 126 possible extra-game boxes stay outside the core inventory. [Remaining exact scopes](remaining-requests.csv.gz) · [Conditional daily dependencies](../conditional-slate-dependencies.csv)

Supabase project dashboard showed a **32 GB gp3 disk, 16.25 GB used and 15.75 GB free**, with 15.1 GB database, 1 GB WAL and 187.6 MB system as displayed. The configured autoscaling ceiling was 32 GB. Small compute had 2 GB RAM. During inspection the dashboard showed about 5% CPU, 52% memory, 16/90 connections and 99% I/O balance. Disk configuration was 3,000 IOPS and 125 MB/s. PostgreSQL reported 512 MB shared buffers and 5 MB work_mem. The scheduled Render service is on Starter; its production peak under a full regular-season slate remains unmeasured.

At pilot density the 8,357 missing games × 294 pitches imply about **2.32 GB normalized growth**, including about 0.64 GB indexes. First-version evidence plus normalized relations totals approximately **5.37 GB**. Allow another 0.54–1.35 GB as a sensitivity case for revisions, receipts, TOAST overhead and dead tuples. Normalized inserts alone imply about **3.51 GB cumulative WAL**. Raw retention adds WAL. Temporary spill and WAL retained concurrently depend on batch size, checkpointing and replication. Reserve at least 2 GB for that working space and monitor actual disk, temp and retained WAL per batch. Estimated permanent growth plus the working reserve fits current free space. Sustained write throughput and the largest regular-season day remain unproven.

The organization's dashboard showed 210.059 of 250 GB uncached egress in the observed billing period, leaving 39.941 GB shared across projects. One full logical remote reread could transfer about 7.9 GB before overhead. Reuse each body in one pass. Expected incremental hosting cost is **$0 within current allocations**, subject to ordinary usage and egress. No upgrade is recommended. If observed growth consumes the reserve, a separately approved 32-to-40 GB gp3 increase would add about $1/month at the published price. [Supabase disk pricing](https://supabase.com/docs/guides/platform/manage-your-usage/disk-size)

## Recommended execution

1. Using the retained pilot only, qualify a bounded historical game-source binding to the existing final confirmation, exact dated schedule, PBP digest and daily CSV receipt. Preserve the sources' original identities. Exercise the historical projector and same-slate Savant reader with positive, corrected and stale examples before releasing any bulk inventory.
2. After approval, start with up to 25 game scopes and one complete regular-season daily slate, serialized. Recheck accepted scopes and digests before enqueueing. Record field-level gains, physical growth, peak RSS, temp, WAL, remaining disk, billed egress and ordinary writer health. Keep the existing 16 MiB daily adapter limit. Hold a day with an oversized response or incomplete slate.
3. If that tranche fits the measured envelope, proceed in resumable batches of up to 100 games or one complete daily slate per checkpoint. Budget roughly 6–18 active hours across batches, based on 1–3 s per serialized request plus approximately one hour of pilot-density projection, verification and backoff. Delayed or refused scopes can extend elapsed time. Persist the existing job/attempt state and accepted hashes. Resume uncompleted work only. Pause on writer contention, changed source hashes, unresolved identity, loss of recovery proof or insufficient headroom. Recalculate remaining storage and billing each batch.
4. Verify unchanged official lines and identities, corrected detail invalidation, per-pitcher totals, measurement-specific availability and independent sample reads before counting a game as delivered. Keep raw revisions where reconciliation is incomplete.

## Verification and revisions

85 backend regression tests passed. The production-equivalent rehearsal also exercised the restricted projector, rejected a wrong owner, restored permissions on failure and repeated the successful correction without changes. All 12 live old detail keys were rejected. The public API, frontend and scheduled writer retained their deployed revisions.

| Authority | Revision |
|---|---|
| Render API | f256a810f68eed267bae723714ecbb28653648db |
| Vercel frontend | 37c55398b55121c2f90c01f1d54d27d997d72042 |
| Scheduled writer | 300e846642b5644a133bfd904ce3caf7d74247fc |
| Approved private implementation | 7971ca9a3a275251b47627573fc24b3d2c19a052 |
| Approved application documentation | c23f894bb807fbfc67cfc4400b6e9c398013d3bb |
| Offline comparison utility, private review branch | 2776828033bf5f73e59fd0d1687d15aea3d6c1c7 |

Both review branches are named `codex/phase2-pitch-pilot-closeout`. Production source receipts record execution on December 10, 2026 UTC. Bulk acquisition remains a separate founder decision.
